// Media storage (Supabase Storage + Cloudinary): signed upload intents and deletion.

const crypto = require('crypto');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { db, getSupabaseClient } = require('./database');

const SUPABASE_STORAGE_BUCKET = process.env.SUPABASE_STORAGE_BUCKET || 'gallery';
const CLOUDINARY_FOLDERS = {
  gallery: process.env.CLOUDINARY_FOLDER || 'gallery',
  announcements: process.env.CLOUDINARY_ANNOUNCEMENT_FOLDER || 'announcements'
};

const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = /^image\/(jpeg|png|webp|gif|avif)$/;

const getCloudinaryConfig = () => ({
  cloudName: process.env.CLOUDINARY_CLOUD_NAME,
  apiKey: process.env.CLOUDINARY_API_KEY,
  apiSecret: process.env.CLOUDINARY_API_SECRET
});

const hasCloudinaryConfig = () => {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  return Boolean(cloudName && apiKey && apiSecret);
};

const cloudinarySignature = (params, apiSecret) => {
  const payload = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join('&');
  return crypto.createHash('sha1').update(payload + apiSecret).digest('hex');
};

/** Returns an error message if the upload request is not acceptable, otherwise null. */
function validateUpload({ filename, mimeType, sizeBytes }) {
  if (!filename || !mimeType) return 'Filename and mimeType are required';
  if (!ALLOWED_IMAGE_TYPES.test(mimeType)) return 'Only JPEG, PNG, WebP, GIF or AVIF images are supported';
  if (sizeBytes && Number(sizeBytes) > MAX_UPLOAD_BYTES) return 'Image is too large (15 MB maximum)';
  return null;
}

const buildSupabasePath = (fileName, folder) => {
  const now = new Date();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  const safeName = path.basename(fileName || 'file').toLowerCase().replace(/[^a-z0-9._-]/g, '-');
  return `${folder}/${now.getUTCFullYear()}/${month}/${uuidv4()}-${safeName}`;
};

const createSupabaseIntent = async (fileName, folder) => {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase not configured');

  const filePath = buildSupabasePath(fileName, folder);
  const bucket = supabase.storage.from(SUPABASE_STORAGE_BUCKET);
  const { data, error } = await bucket.createSignedUploadUrl(filePath);
  if (error || !data?.signedUrl) throw error || new Error('Failed to create signed upload URL');

  return {
    provider: 'supabase',
    uploadUrl: data.signedUrl,
    path: filePath,
    publicUrl: bucket.getPublicUrl(filePath).data.publicUrl
  };
};

const createCloudinaryIntent = (folder) => {
  const config = getCloudinaryConfig();
  if (!hasCloudinaryConfig()) throw new Error('Cloudinary not configured');

  const timestamp = Math.floor(Date.now() / 1000);
  const signed = { timestamp, ...(folder ? { folder } : {}) };

  return {
    provider: 'cloudinary',
    uploadUrl: `https://api.cloudinary.com/v1_1/${config.cloudName}/image/upload`,
    params: {
      api_key: config.apiKey,
      timestamp,
      signature: cloudinarySignature(signed, config.apiSecret),
      ...(folder ? { folder } : {})
    }
  };
};

/** Picks the provider that currently holds fewer gallery images, so storage stays balanced. */
const chooseProvider = async () => {
  const providers = [];
  if (getSupabaseClient()) providers.push('supabase');
  if (hasCloudinaryConfig()) providers.push('cloudinary');

  if (providers.length <= 1) return providers[0] || null;

  const [supabaseCount, cloudinaryCount] = await Promise.all([
    db.getGalleryProviderCount('supabase'),
    db.getGalleryProviderCount('cloudinary')
  ]);

  if (supabaseCount === cloudinaryCount) return Math.random() < 0.5 ? 'supabase' : 'cloudinary';
  return supabaseCount < cloudinaryCount ? 'supabase' : 'cloudinary';
};

/** kind: 'gallery' | 'announcements'. Falls back to the other provider if the first fails. */
async function createUploadIntent(fileName, kind = 'gallery') {
  const preferred = await chooseProvider();
  if (!preferred) throw new Error('No storage providers configured');

  const order = preferred === 'supabase' ? ['supabase', 'cloudinary'] : ['cloudinary', 'supabase'];
  let lastError = null;

  for (const provider of order) {
    try {
      if (provider === 'supabase') return await createSupabaseIntent(fileName, kind);
      return createCloudinaryIntent(CLOUDINARY_FOLDERS[kind]);
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error('Failed to create upload intent');
}

const deleteCloudinaryAsset = async (publicId) => {
  const config = getCloudinaryConfig();
  if (!hasCloudinaryConfig()) throw new Error('Cloudinary not configured');

  const timestamp = Math.floor(Date.now() / 1000);
  const body = new URLSearchParams({
    public_id: publicId,
    timestamp: String(timestamp),
    api_key: config.apiKey,
    signature: cloudinarySignature({ public_id: publicId, timestamp }, config.apiSecret)
  });

  const response = await fetch(`https://api.cloudinary.com/v1_1/${config.cloudName}/image/destroy`, {
    method: 'POST',
    body
  });
  const result = await response.json().catch(() => ({}));

  if (result.result !== 'ok' && result.result !== 'not found') {
    throw new Error(result.error?.message || 'Cloudinary delete failed');
  }
};

/** Deletes a stored file. Throws if the provider rejects the request. */
async function deleteAsset(provider, key) {
  if (!provider || !key) return;

  if (provider === 'supabase') {
    const supabase = getSupabaseClient();
    if (!supabase) throw new Error('Supabase not configured');
    const { error } = await supabase.storage.from(SUPABASE_STORAGE_BUCKET).remove([key]);
    if (error) throw error;
  } else if (provider === 'cloudinary') {
    await deleteCloudinaryAsset(key);
  }
}

/** Best-effort delete: logs failures instead of throwing, so a database change is never blocked. */
async function deleteAssetQuietly(provider, key) {
  try {
    await deleteAsset(provider, key);
  } catch (error) {
    console.error(`Could not delete ${provider} asset "${key}":`, error.message || error);
  }
}

module.exports = {
  validateUpload,
  createUploadIntent,
  deleteAsset,
  deleteAssetQuietly
};
