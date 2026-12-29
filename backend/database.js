const { createClient } = require('@supabase/supabase-js');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

// ---------------------------------------------------------------------------
// Supabase client
// ---------------------------------------------------------------------------
let supabase = null;
let warnedMissingConfig = false;
const STATE_BUCKET = 'site-state'; // private notes the server keeps for itself

function getSupabaseClient() {
  if (supabase) return supabase;

  const url = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    if (!warnedMissingConfig) {
      console.warn('⚠️  SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not set; database calls will fail.');
      warnedMissingConfig = true;
    }
    return null;
  }

  supabase = createClient(url, serviceKey);
  return supabase;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Today's date (YYYY-MM-DD) in Oman, where the church meets (UTC+4, no DST). */
const omanToday = () => new Date(Date.now() + 4 * 3600 * 1000).toISOString().slice(0, 10);

/** Drops undefined keys so a partial update never overwrites columns the caller did not send. */
const pickDefined = (obj) =>
  Object.fromEntries(Object.entries(obj || {}).filter(([, value]) => value !== undefined));

// Event locations are no longer published: strip them from anything returned.
const stripEventLocation = (event) => {
  if (!event || typeof event !== 'object') return event;
  const { location, ...rest } = event;
  return rest;
};

// The table stores topic_english / topic_malayalam; the API exposes topic / topic_alternate as well.
const withStudyAliases = (study) =>
  study ? { ...study, topic: study.topic_english, topic_alternate: study.topic_malayalam } : study;

// ---------------------------------------------------------------------------
// Database access
//
// Read and write methods THROW on database errors, so routes can answer with a 5xx
// instead of pretending an outage is "no data".
// Lookups return null when a row does not exist; deletes return false when nothing matched.
// ---------------------------------------------------------------------------
class SupabaseDB {
  client() {
    const client = getSupabaseClient();
    if (!client) throw new Error('Database is not configured');
    return client;
  }

  async list(table, { orderBy = 'created_at', ascending = false, filter } = {}) {
    let query = this.client().from(table).select('*');
    if (filter) query = filter(query);
    const { data, error } = await query.order(orderBy, { ascending });
    if (error) throw error;
    return data || [];
  }

  async findById(table, id) {
    const { data, error } = await this.client().from(table).select('*').eq('id', id).maybeSingle();
    if (error) throw error;
    return data || null;
  }

  async insert(table, row) {
    const { data, error } = await this.client()
      .from(table)
      .insert({ id: uuidv4(), ...row, created_at: new Date().toISOString() })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  /** Returns the updated row, or null if no row has that id. */
  async update(table, id, patch) {
    const { data, error } = await this.client()
      .from(table)
      .update(pickDefined(patch))
      .eq('id', id)
      .select()
      .maybeSingle();
    if (error) throw error;
    return data || null;
  }

  /** Returns true if a row was deleted, false if no row has that id. */
  async remove(table, id) {
    const { data, error } = await this.client().from(table).delete().eq('id', id).select('id');
    if (error) throw error;
    return (data || []).length > 0;
  }

  // ---- Admin users --------------------------------------------------------
  async getAdminUserByUsername(username) {
    const { data, error } = await this.client()
      .from('admin_users')
      .select('*')
      .eq('username', username)
      .maybeSingle();
    if (error) throw error;
    return data || null;
  }

  async updateAdminLastLogin(userId) {
    try {
      await this.client().from('admin_users').update({ last_login: new Date().toISOString() }).eq('id', userId);
    } catch (error) {
      // Not worth failing a login over.
      console.error('Error updating admin last login:', error.message || error);
    }
  }

  // ---- Contact forms ------------------------------------------------------
  getAllContactForms() { return this.list('contact_forms'); }
  createContactForm(form) { return this.insert('contact_forms', { ...form, isread: false }); }
  async markContactFormAsRead(id) { return Boolean(await this.update('contact_forms', id, { isread: true })); }
  deleteContactForm(id) { return this.remove('contact_forms', id); }

  // ---- Events -------------------------------------------------------------
  async getAllEvents() { return (await this.list('events')).map(stripEventLocation); }
  async getPublicEvents() { return (await this.list('events', { orderBy: 'date', ascending: true })).map(stripEventLocation); }
  async getEventById(id) { return stripEventLocation(await this.findById('events', id)); }
  // `location` is a legacy column; it is kept empty and never published.
  async createEvent(event) { return stripEventLocation(await this.insert('events', { ...event, location: '' })); }
  async updateEvent(id, event) { return stripEventLocation(await this.update('events', id, { ...event, location: '' })); }
  deleteEvent(id) { return this.remove('events', id); }

  // ---- Announcements ------------------------------------------------------
  getAllAnnouncements() { return this.list('announcements'); }
  getAnnouncementById(id) { return this.findById('announcements', id); }
  createAnnouncement(announcement) { return this.insert('announcements', announcement); }
  updateAnnouncement(id, announcement) { return this.update('announcements', id, announcement); }
  deleteAnnouncement(id) { return this.remove('announcements', id); }

  // ---- Media --------------------------------------------------------------
  getAllMedia() { return this.list('media'); }
  createMedia(media) { return this.insert('media', media); }
  updateMedia(id, media) { return this.update('media', id, media); }
  deleteMedia(id) { return this.remove('media', id); }

  // YouTube videos the site has already dealt with: one empty file per video in a private storage
  // bucket. Creating a file that exists fails, so only one request can ever claim a video.
  handledVideos() { return this.client().storage.from(STATE_BUCKET); }

  async listHandledVideos() {
    const { data, error } = await this.handledVideos().list('youtube', { limit: 1000, sortBy: { column: 'created_at', order: 'desc' } });
    if (error && !/not found/i.test(error.message)) throw error;
    return new Set((data || []).map((file) => file.name));
  }

  /** Returns true if this call marked the video, false if it was marked before. */
  async markVideoHandled(videoId) {
    const mark = () => this.handledVideos().upload(`youtube/${videoId}`, 'handled', { contentType: 'text/plain', upsert: false });
    let { error } = await mark();
    if (error && /bucket not found/i.test(error.message)) {
      await this.client().storage.createBucket(STATE_BUCKET, { public: false });
      ({ error } = await mark());
    }
    if (!error) return true;
    if (String(error.statusCode) === '409' || /already exists/i.test(error.message)) return false;
    throw error;
  }

  async unmarkVideo(videoId) {
    const { error } = await this.handledVideos().remove([`youtube/${videoId}`]);
    if (error) console.error(`Could not unmark video ${videoId}:`, error.message);
  }

  // ---- Bible studies ------------------------------------------------------
  async getUpcomingBibleStudy() {
    const { data, error } = await this.client()
      .from('bible_studies')
      .select('*')
      .gte('date', omanToday())
      .order('date', { ascending: true })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return withStudyAliases(data);
  }

  async getLatestBibleStudy() {
    const { data, error } = await this.client()
      .from('bible_studies')
      .select('*')
      .order('date', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return withStudyAliases(data);
  }

  /** The study held on a given day (YYYY-MM-DD), or null. */
  async getBibleStudyByDate(date) {
    const { data, error } = await this.client()
      .from('bible_studies')
      .select('*')
      .eq('date', date)
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return withStudyAliases(data);
  }

  async getAllBibleStudies() {
    return (await this.list('bible_studies', { orderBy: 'date' })).map(withStudyAliases);
  }

  async createBibleStudy(study) {
    const { data, error } = await this.client().from('bible_studies').insert([study]).select().single();
    if (error) throw error;
    return withStudyAliases(data);
  }

  async updateBibleStudy(id, study) { return withStudyAliases(await this.update('bible_studies', id, study)); }
  deleteBibleStudy(id) { return this.remove('bible_studies', id); }

  // ---- Gallery ------------------------------------------------------------
  getAllGalleryImages() { return this.list('gallery_images'); }
  getPublishedGalleryImages() { return this.list('gallery_images', { filter: (q) => q.eq('is_published', true) }); }
  getGalleryImageById(id) { return this.findById('gallery_images', id); }
  createGalleryImage(image) { return this.insert('gallery_images', image); }
  deleteGalleryImage(id) { return this.remove('gallery_images', id); }
  async updateGalleryImageCaption(id, caption) { return Boolean(await this.update('gallery_images', id, { caption })); }

  async getGalleryProviderCount(provider) {
    const { count, error } = await this.client()
      .from('gallery_images')
      .select('*', { count: 'exact', head: true })
      .eq('provider', provider);
    if (error) throw error;
    return count || 0;
  }
}

// ---------------------------------------------------------------------------
// Passwords
// ---------------------------------------------------------------------------

// Compared against when a username does not exist, so "unknown user" and "wrong password"
// take the same time and cannot be told apart.
// Written out, because working it out at start-up delays the first visitor after every sleep.
const DUMMY_HASH = '$2a$10$7e3L2fC82hxfwj.DTio8n.ozE079odvL1OU9702w1MEe6Q5eRVMR.';

async function verifyPassword(plainPassword, hashedPassword) {
  try {
    return await bcrypt.compare(plainPassword, hashedPassword || DUMMY_HASH);
  } catch (error) {
    console.error('Error verifying password:', error.message || error);
    return false;
  }
}

const db = new SupabaseDB();

module.exports = {
  db,
  getSupabaseClient,
  verifyPassword,
  omanToday,
  SupabaseDB
};
