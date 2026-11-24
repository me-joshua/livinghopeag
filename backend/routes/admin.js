
const crypto = require('crypto');
const https = require('https');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const express = require('express');
const { db, verifyPassword, getSupabaseClient } = require('../database');
const { createAccessToken, requireAuth } = require('../auth');

const router = express.Router();

// Update gallery image caption (protected)
router.put('/gallery/:id/caption', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { caption } = req.body;
    if (!caption || typeof caption !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Caption is required'
      });
    }
    const updated = await db.updateGalleryImageCaption(id, caption);
    if (!updated) {
      return res.status(404).json({
        success: false,
        error: 'Gallery image not found or update failed'
      });
    }
    res.json({ success: true, data: { id, caption } });
  } catch (error) {
    console.error('Error updating gallery caption:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update gallery caption'
    });
  }
});

const SUPABASE_STORAGE_BUCKET = process.env.SUPABASE_STORAGE_BUCKET || 'gallery';
const CLOUDINARY_FOLDER = process.env.CLOUDINARY_FOLDER || 'gallery';
const CLOUDINARY_ANNOUNCEMENT_FOLDER = process.env.CLOUDINARY_ANNOUNCEMENT_FOLDER || 'announcements';

const sanitizeFileName = (fileName) => {
  if (!fileName) return 'file';
  return fileName.toLowerCase().replace(/[^a-z0-9._-]/g, '-');
};

const buildSupabasePath = (fileName, folderName = 'gallery') => {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  const safeName = sanitizeFileName(path.basename(fileName));
  return `${folderName}/${year}/${month}/${uuidv4()}-${safeName}`;
};

const getCloudinaryConfig = () => ({
  cloudName: process.env.CLOUDINARY_CLOUD_NAME,
  apiKey: process.env.CLOUDINARY_API_KEY,
  apiSecret: process.env.CLOUDINARY_API_SECRET
});

const hasCloudinaryConfig = () => {
  const config = getCloudinaryConfig();
  return Boolean(config.cloudName && config.apiKey && config.apiSecret);
};

const createCloudinarySignature = (params, apiSecret) => {
  const payload = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join('&');
  return crypto.createHash('sha1').update(payload + apiSecret).digest('hex');
};

const createSupabaseUploadIntent = async (fileName, folderName = 'gallery') => {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error('Supabase not configured');
  }

  const filePath = buildSupabasePath(fileName, folderName);
  const { data, error } = await supabase.storage
    .from(SUPABASE_STORAGE_BUCKET)
    .createSignedUploadUrl(filePath);

  if (error || !data?.signedUrl) {
    throw error || new Error('Failed to create signed upload URL');
  }

  const { data: publicUrlData } = supabase.storage
    .from(SUPABASE_STORAGE_BUCKET)
    .getPublicUrl(filePath);

  return {
    provider: 'supabase',
    uploadUrl: data.signedUrl,
    path: filePath,
    publicUrl: publicUrlData.publicUrl
  };
};

const createCloudinaryUploadIntent = (folderName = CLOUDINARY_FOLDER) => {
  const config = getCloudinaryConfig();
  if (!config.cloudName || !config.apiKey || !config.apiSecret) {
    throw new Error('Cloudinary not configured');
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const signatureParams = { timestamp };
  if (folderName) {
    signatureParams.folder = folderName;
  }

  const signature = createCloudinarySignature(signatureParams, config.apiSecret);

  return {
    provider: 'cloudinary',
    uploadUrl: `https://api.cloudinary.com/v1_1/${config.cloudName}/image/upload`,
    params: {
      api_key: config.apiKey,
      timestamp,
      signature,
      ...(folderName ? { folder: folderName } : {})
    }
  };
};

const chooseGalleryProvider = async () => {
  const providers = [];
  if (getSupabaseClient()) providers.push('supabase');
  if (hasCloudinaryConfig()) providers.push('cloudinary');

  if (providers.length === 0) return null;
  if (providers.length === 1) return providers[0];

  const [supabaseCount, cloudinaryCount] = await Promise.all([
    db.getGalleryProviderCount('supabase'),
    db.getGalleryProviderCount('cloudinary')
  ]);

  if (supabaseCount === cloudinaryCount) {
    return Math.random() < 0.5 ? 'supabase' : 'cloudinary';
  }

  return supabaseCount <= cloudinaryCount ? 'supabase' : 'cloudinary';
};

const createGalleryUploadIntent = async (fileName) => {
  const preferred = await chooseGalleryProvider();
  if (!preferred) {
    throw new Error('No storage providers configured');
  }

  const order = preferred === 'supabase'
    ? ['supabase', 'cloudinary']
    : ['cloudinary', 'supabase'];

  let lastError = null;

  for (const provider of order) {
    try {
      if (provider === 'supabase') {
        return await createSupabaseUploadIntent(fileName, 'gallery');
      }
      if (provider === 'cloudinary') {
        return createCloudinaryUploadIntent(CLOUDINARY_FOLDER);
      }
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error('Failed to create upload intent');
};

const createAnnouncementUploadIntent = async (fileName) => {
  const preferred = await chooseGalleryProvider();
  if (!preferred) {
    throw new Error('No storage providers configured');
  }

  const order = preferred === 'supabase'
    ? ['supabase', 'cloudinary']
    : ['cloudinary', 'supabase'];

  let lastError = null;

  for (const provider of order) {
    try {
      if (provider === 'supabase') {
        return await createSupabaseUploadIntent(fileName, 'announcements');
      }
      if (provider === 'cloudinary') {
        return createCloudinaryUploadIntent(CLOUDINARY_ANNOUNCEMENT_FOLDER);
      }
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error('Failed to create upload intent');
};

const deleteCloudinaryAsset = (publicId) => new Promise((resolve, reject) => {
  const config = getCloudinaryConfig();
  if (!config.cloudName || !config.apiKey || !config.apiSecret) {
    reject(new Error('Cloudinary not configured'));
    return;
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const signature = createCloudinarySignature({ public_id: publicId, timestamp }, config.apiSecret);
  const body = new URLSearchParams({
    public_id: publicId,
    timestamp: String(timestamp),
    api_key: config.apiKey,
    signature
  });

  const request = https.request({
    method: 'POST',
    hostname: 'api.cloudinary.com',
    path: `/v1_1/${config.cloudName}/image/destroy`,
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Content-Length': Buffer.byteLength(body.toString())
    }
  }, (response) => {
    let data = '';
    response.on('data', (chunk) => {
      data += chunk;
    });
    response.on('end', () => {
      try {
        const parsed = JSON.parse(data || '{}');
        if (parsed.result === 'ok' || parsed.result === 'not found') {
          resolve(parsed);
        } else {
          reject(new Error(parsed.error?.message || 'Cloudinary delete failed'));
        }
      } catch (error) {
        reject(error);
      }
    });
  });

  request.on('error', (error) => {
    reject(error);
  });

  request.write(body.toString());
  request.end();
});

// Login endpoint
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        error: 'Username and password are required'
      });
    }

    const user = await db.getAdminUserByUsername(username);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    const passwordValid = await verifyPassword(password, user.password_hash);
    
    if (!passwordValid) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    if (!user.is_active) {
      return res.status(401).json({
        success: false,
        error: 'Account is disabled'
      });
    }

    await db.updateAdminLastLogin(user.id);

    const token = createAccessToken({
      userId: user.id,
      username: user.username
    });

    res.json({
      success: true,
      data: {
        access_token: token,
        token_type: 'bearer',
        user: {
          id: user.id,
          username: user.username,
          email: user.email
        }
      }
    });

  } catch (error) {
    console.error('Error during admin login:', error);
    res.status(500).json({
      success: false,
      error: 'Login failed'
    });
  }
});

// Gallery endpoints (protected)
router.get('/gallery', requireAuth, async (req, res) => {
  try {
    const images = await db.getAllGalleryImages();
    res.json({
      success: true,
      data: (images || []).map((image) => ({
        id: image.id,
        caption: image.caption,
        public_url: image.public_url,
        thumbnail_url: image.thumbnail_url,
        mime_type: image.mime_type,
        created_at: image.created_at,
        is_published: image.is_published
      }))
    });
  } catch (error) {
    console.error('Error fetching gallery images:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch gallery images'
    });
  }
});

router.post('/gallery/upload-intent', requireAuth, async (req, res) => {
  try {
    const { filename, mimeType } = req.body;

    if (!filename || !mimeType) {
      return res.status(400).json({
        success: false,
        error: 'Filename and mimeType are required'
      });
    }

    if (!mimeType.startsWith('image/')) {
      return res.status(400).json({
        success: false,
        error: 'Only image uploads are supported'
      });
    }

    const intent = await createGalleryUploadIntent(filename);
    res.json({
      success: true,
      data: intent
    });
  } catch (error) {
    console.error('Error creating gallery upload intent:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create upload intent'
    });
  }
});

router.post('/gallery/confirm', requireAuth, async (req, res) => {
  try {
    const {
      caption,
      public_url,
      thumbnail_url,
      provider,
      provider_key,
      mime_type,
      size_bytes,
      is_published
    } = req.body;

    if (!public_url || !provider) {
      return res.status(400).json({
        success: false,
        error: 'public_url and provider are required'
      });
    }

    const image = await db.createGalleryImage({
      caption: caption || null,
      public_url,
      thumbnail_url: thumbnail_url || null,
      provider,
      provider_key: provider_key || null,
      mime_type: mime_type || null,
      size_bytes: size_bytes || null,
      created_by: req.user?.id || null,
      is_published: typeof is_published === 'boolean' ? is_published : true
    });

    if (!image) {
      return res.status(500).json({
        success: false,
        error: 'Failed to save gallery image'
      });
    }

    res.status(201).json({
      success: true,
      data: image
    });
  } catch (error) {
    console.error('Error confirming gallery upload:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to confirm gallery upload'
    });
  }
});

router.delete('/gallery/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const image = await db.getGalleryImageById(id);

    if (!image) {
      return res.status(404).json({
        success: false,
        error: 'Gallery image not found'
      });
    }

    try {
      if (image.provider === 'supabase' && image.provider_key) {
        const supabase = getSupabaseClient();
        if (!supabase) {
          throw new Error('Supabase not configured');
        }

        const { error } = await supabase.storage
          .from(SUPABASE_STORAGE_BUCKET)
          .remove([image.provider_key]);

        if (error) {
          throw error;
        }
      }

      if (image.provider === 'cloudinary' && image.provider_key) {
        await deleteCloudinaryAsset(image.provider_key);
      }
    } catch (storageError) {
      console.error('Error deleting gallery image from storage:', storageError);
      return res.status(500).json({
        success: false,
        error: 'Failed to delete gallery image from storage'
      });
    }

    const success = await db.deleteGalleryImage(id);

    if (!success) {
      return res.status(500).json({
        success: false,
        error: 'Failed to delete gallery image'
      });
    }

    res.json({
      success: true,
      data: { message: 'Gallery image deleted successfully' }
    });
  } catch (error) {
    console.error('Error deleting gallery image:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete gallery image'
    });
  }
});

// Get all contact forms (protected)
router.get('/contact-forms', requireAuth, async (req, res) => {
  try {
    const contactForms = await db.getAllContactForms();
    res.json({
      success: true,
      data: contactForms
    });
  } catch (error) {
    console.error('Error fetching contact forms:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch contact forms'
    });
  }
});

// Mark contact form as read (protected)
router.patch('/contact-forms/:id/read', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    
    const success = await db.markContactFormAsRead(id);
    
    if (!success) {
      return res.status(500).json({
        success: false,
        error: 'Failed to mark message as read'
      });
    }

    res.json({
      success: true,
      data: { message: 'Message marked as read' }
    });
  } catch (error) {
    console.error('Error marking message as read:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to mark message as read'
    });
  }
});
// Delete contact form / message (protected)
router.delete(['/contact-forms/:id', '/contact-messages/:id'], requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const success = await db.deleteContactForm(id);

    if (!success) {
      return res.status(500).json({
        success: false,
        error: 'Failed to delete contact message'
      });
    }

    res.json({
      success: true,
      data: { message: 'Contact message deleted successfully' }
    });
  } catch (error) {
    console.error('Error deleting contact message:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete contact message'
    });
  }
});

// Get all announcements (protected)
router.get('/announcements', requireAuth, async (req, res) => {
  try {
    const announcements = await db.getAllAnnouncements();
    res.json({
      success: true,
      data: announcements
    });
  } catch (error) {
    console.error('Error fetching announcements:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch announcements'
    });
  }
});

router.post('/announcements/upload-intent', requireAuth, async (req, res) => {
  try {
    const { filename, mimeType } = req.body;

    if (!filename || !mimeType) {
      return res.status(400).json({
        success: false,
        error: 'Filename and mimeType are required'
      });
    }

    if (!mimeType.startsWith('image/')) {
      return res.status(400).json({
        success: false,
        error: 'Only image uploads are supported'
      });
    }

    const intent = await createAnnouncementUploadIntent(filename);
    res.json({
      success: true,
      data: intent
    });
  } catch (error) {
    console.error('Error creating announcement upload intent:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create upload intent'
    });
  }
});

// Create announcement (protected)
router.post('/announcements', requireAuth, async (req, res) => {
  try {
    const {
      title,
      content,
      date,
      icon,
      event_date,
      event_id,
      poster_url,
      poster_thumbnail_url,
      poster_provider,
      poster_provider_key
    } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        error: 'Title and content are required'
      });
    }

    const announcement = await db.createAnnouncement({
      title,
      content,
      date: date || new Date().toISOString().split('T')[0], // Use provided date or current date
      event_date: event_date || null,
      event_id: event_id || null,
      poster_url: poster_url || null,
      poster_thumbnail_url: poster_thumbnail_url || null,
      poster_provider: poster_provider || null,
      poster_provider_key: poster_provider_key || null,
      icon: icon || 'Megaphone' // Use provided icon or default
    });

    if (!announcement) {
      return res.status(500).json({
        success: false,
        error: 'Failed to create announcement'
      });
    }

    res.status(201).json({
      success: true,
      data: announcement
    });
  } catch (error) {
    console.error('Error creating announcement:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create announcement'
    });
  }
});

// Update announcement (protected)
router.put('/announcements/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      content,
      date,
      icon,
      event_date,
      event_id,
      poster_url,
      poster_thumbnail_url,
      poster_provider,
      poster_provider_key
    } = req.body;

    const announcement = await db.updateAnnouncement(id, {
      title,
      content,
      date,
      event_date: event_date || null,
      event_id: event_id || null,
      poster_url: poster_url || null,
      poster_thumbnail_url: poster_thumbnail_url || null,
      poster_provider: poster_provider || null,
      poster_provider_key: poster_provider_key || null,
      icon
    });

    if (!announcement) {
      return res.status(500).json({
        success: false,
        error: 'Failed to update announcement'
      });
    }

    res.json({
      success: true,
      data: announcement
    });
  } catch (error) {
    console.error('Error updating announcement:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update announcement'
    });
  }
});

// Delete announcement (protected)
router.delete('/announcements/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;

    const success = await db.deleteAnnouncement(id);

    if (!success) {
      return res.status(500).json({
        success: false,
        error: 'Failed to delete announcement'
      });
    }

    res.json({
      success: true,
      data: { message: 'Announcement deleted successfully' }
    });
  } catch (error) {
    console.error('Error deleting announcement:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete announcement'
    });
  }
});

// Events endpoints (protected)
router.get('/events', requireAuth, async (req, res) => {
  try {
    const events = await db.getAllEvents();
    res.json({
      success: true,
      data: events
    });
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch events'
    });
  }
});

router.post('/events', requireAuth, async (req, res) => {
  try {
    const { title, description, date, time, location, category, registration_required, contact_info, gallery_folder_url, image_url } = req.body;

    if (!title || !description || !date || !time || !location) {
      return res.status(400).json({
        success: false,
        error: 'Title, description, date, time, and location are required'
      });
    }

    const event = await db.createEvent({
      title,
      description,
      date,
      time,
      location,
      category: category || null,
      registration_required: registration_required || false,
      contact_info: contact_info || null,
      gallery_folder_url: gallery_folder_url || null,
      image_url: image_url || null
    });

    if (!event) {
      return res.status(500).json({
        success: false,
        error: 'Failed to create event'
      });
    }

    res.status(201).json({
      success: true,
      data: event
    });
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create event'
    });
  }
});

router.put('/events/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, date, time, location, category, registration_required, contact_info, gallery_folder_url, image_url } = req.body;

    const event = await db.updateEvent(id, {
      title,
      description,
      date,
      time,
      location,
      category,
      registration_required,
      contact_info,
      gallery_folder_url,
      image_url
    });

    if (!event) {
      return res.status(500).json({
        success: false,
        error: 'Failed to update event'
      });
    }

    res.json({
      success: true,
      data: event
    });
  } catch (error) {
    console.error('Error updating event:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update event'
    });
  }
});

router.delete('/events/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;

    const success = await db.deleteEvent(id);

    if (!success) {
      return res.status(500).json({
        success: false,
        error: 'Failed to delete event'
      });
    }

    res.json({
      success: true,
      data: { message: 'Event deleted successfully' }
    });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete event'
    });
  }
});

// Media endpoints (protected)
router.get('/media', requireAuth, async (req, res) => {
  try {
    const media = await db.getAllMedia();
    res.json({
      success: true,
      data: media
    });
  } catch (error) {
    console.error('Error fetching media:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch media'
    });
  }
});

router.post('/media', requireAuth, async (req, res) => {
  try {
    const { title, name, date, description, video_url, audio_url, scripture, series, duration } = req.body;

    if (!title || !name || !date) {
      return res.status(400).json({
        success: false,
        error: 'Title, name, and date are required'
      });
    }

    const media = await db.createMedia({
      title,
      name,
      date,
      description: description || '',
      video_url: video_url || null,
      audio_url: audio_url || null,
      scripture: scripture || null,
      series: series || null,
      duration: duration || null
    });

    if (!media) {
      return res.status(500).json({
        success: false,
        error: 'Failed to create media'
      });
    }

    res.status(201).json({
      success: true,
      data: media
    });
  } catch (error) {
    console.error('Error creating media:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create media'
    });
  }
});

router.put('/media/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, name, date, description, video_url, audio_url, scripture, series, duration } = req.body;

    const media = await db.updateMedia(id, {
      title,
      name,
      date,
      description,
      video_url,
      audio_url,
      scripture,
      series,
      duration
    });

    if (!media) {
      return res.status(500).json({
        success: false,
        error: 'Failed to update media'
      });
    }

    res.json({
      success: true,
      data: media
    });
  } catch (error) {
    console.error('Error updating media:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update media'
    });
  }
});

router.delete('/media/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;

    const success = await db.deleteMedia(id);

    if (!success) {
      return res.status(500).json({
        success: false,
        error: 'Failed to delete media'
      });
    }

    res.json({
      success: true,
      data: { message: 'Media deleted successfully' }
    });
  } catch (error) {
    console.error('Error deleting media:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete media'
    });
  }
});

// Bible Study Endpoints (protected)
router.get('/bible-studies', requireAuth, async (req, res) => {
  try {
    const studies = await db.getAllBibleStudies();
    
    // Map database columns to frontend expectations
    const mappedStudies = studies.map(study => ({
      ...study,
      topic: study.topic_english,
      topic_alternate: study.topic_malayalam
    }));

    res.json({
      success: true,
      data: mappedStudies
    });
  } catch (error) {
    console.error('Error fetching bible studies:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch bible studies'
    });
  }
});

router.post('/bible-studies', requireAuth, async (req, res) => {
  try {
    const { date, topic, topic_alternate, leader, meet_link, meet_code, time_description } = req.body;

    if (!date || !topic || !leader) {
      return res.status(400).json({
        success: false,
        error: 'Date, topic, and leader are required'
      });
    }

    const study = await db.createBibleStudy({
      date,
      topic_english: topic,
      topic_malayalam: topic_alternate || null,
      leader,
      meet_link: meet_link || null,
      meet_code: meet_code || null,
      time_description: time_description || null
    });

    if (!study) {
      return res.status(500).json({
        success: false,
        error: 'Failed to create bible study'
      });
    }

    const mappedStudy = {
      ...study,
      topic: study.topic_english,
      topic_alternate: study.topic_malayalam
    };

    res.status(201).json({
      success: true,
      data: mappedStudy
    });
  } catch (error) {
    console.error('Error creating bible study:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create bible study'
    });
  }
});

router.put('/bible-studies/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { date, topic, topic_alternate, leader, meet_link, meet_code, time_description } = req.body;

    const study = await db.updateBibleStudy(id, {
      date,
      topic_english: topic,
      topic_malayalam: topic_alternate,
      leader,
      meet_link,
      meet_code,
      time_description
    });

    if (!study) {
      return res.status(500).json({
        success: false,
        error: 'Failed to update bible study'
      });
    }

    const mappedStudy = {
      ...study,
      topic: study.topic_english,
      topic_alternate: study.topic_malayalam
    };

    res.json({
      success: true,
      data: mappedStudy
    });
  } catch (error) {
    console.error('Error updating bible study:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update bible study'
    });
  }
});

router.delete('/bible-studies/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;

    const success = await db.deleteBibleStudy(id);

    if (!success) {
      return res.status(500).json({
        success: false,
        error: 'Failed to delete bible study'
      });
    }

    res.json({
      success: true,
      data: { message: 'Bible study deleted successfully' }
    });
  } catch (error) {
    console.error('Error deleting bible study:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete bible study'
    });
  }
});


module.exports = router;
