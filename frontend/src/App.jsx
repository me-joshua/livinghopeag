import React, { useState, useEffect, useMemo, useCallback, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import './site/site.css';
import { extractDriveFileId } from './site/lib/drive';
import { optimizeImageUrl } from './site/lib/images';
import { useSiteData } from './site/lib/siteData';
import SceneLayer from './site/three/SceneLayer';
import { sceneRouteFor } from './site/three/sceneState';
import { Nav, Footer, Loader, PosterOverlay, scrollToTop } from './site/ui/chrome';
import { Button, Loading } from './site/ui/motion';
import HomePage from './site/pages/Home';
import KnowGodPage from './site/pages/KnowGod';
import MediaPage from './site/pages/Media';
import EventsPage from './site/pages/Events';
import EventDetailPage from './site/pages/EventDetail';
import GalleryPage from './site/pages/Gallery';
import AboutPage from './site/pages/About';
import GivePage from './site/pages/Give';
import ContactPage from './site/pages/Contact';
import AnnouncementsPage from './site/pages/Announcements';
import { STORIES } from './site/learn/stories';
import { PAGES, applyPageMeta } from './site/seo';
import { LearnPage, StoryPage, BiblePage, PromisePage, preloadPagesWhenIdle } from './site/lazyPages';

const AdminPage = lazy(() => import('./admin/Admin'));
const waiting = (label) => <div className="page-hero container"><Loading label={label} /></div>;

const HERO_IMAGES = ['/images/hero/hero-1.webp', '/images/hero/hero-2.webp', '/images/hero/hero-3.webp'];

const directImage = (url) => {
  const id = url?.includes('drive.google.com') && extractDriveFileId(url);
  return id ? `https://drive.google.com/uc?export=view&id=${id}` : url || '';
};

const toGalleryItem = (item, index) => ({
  id: item.id || index,
  url: optimizeImageUrl(directImage(item.public_url), 2200),
  thumbnail: optimizeImageUrl(directImage(item.thumbnail_url || item.public_url), 700),
  fallbackUrl: directImage(item.public_url),
  type: item.mime_type?.startsWith('video/') ? 'video' : 'image',
  alt: item.caption || `Gallery item ${index + 1}`,
  caption: item.caption || '',
});

const NONE = [];
const pageTransition = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.25, ease: 'easeOut' } },
  exit: { opacity: 0, transition: { duration: 0.1 } },
};

const AppContent = () => {
  const location = useLocation();
  const { pathname } = location;
  const isAdminRoute = pathname.startsWith('/admin');
  const isPromiseRoute = pathname === '/promise'; // fills the screen in church: no menu, no footer
  // Turning a Bible chapter stays on the same page, so it does not replay the page transition.
  const pageKey = pathname.startsWith('/bible') ? '/bible' : pathname;

  const sermons = useSiteData('/api/media', { fallback: NONE });
  const events = useSiteData('/api/events', { fallback: NONE });
  const announcements = useSiteData('/api/announcements', { fallback: NONE });
  const bibleStudy = useSiteData('/api/bible-study');
  const gallery = useSiteData('/api/gallery', { fallback: NONE });
  // Photos from every event's Drive album: fetched the first time the Gallery or About page opens.
  const [wantsPhotos, setWantsPhotos] = useState(false);
  const photosPage = pathname === '/gallery' || pathname === '/about';
  useEffect(() => { if (photosPage) setWantsPhotos(true); }, [photosPage]);
  const eventAlbums = useSiteData('/api/event-photos', { fallback: NONE, enabled: wantsPhotos });
  const eventPhotos = eventAlbums.data;

  const galleryImages = useMemo(() => gallery.data.map(toGalleryItem), [gallery.data]);

  const [poster, setPoster] = useState({ open: false, loading: false, url: '', title: '', thumbnailUrl: '' });
  const openPoster = useCallback((url, title = 'Announcement Poster', thumbnailUrl = '') => {
    if (url) setPoster({ open: true, loading: true, url: optimizeImageUrl(url, 1800), title, thumbnailUrl: thumbnailUrl || url });
  }, []);
  const closePoster = useCallback(() => setPoster((p) => ({ ...p, open: false })), []);

  // Event pages set their own title once the event has loaded
  useEffect(() => {
    const page = PAGES.find((p) => p.path === pathname);
    if (page) applyPageMeta(page);
  }, [pathname]);

  // Strip tracking parameters from URL
  useEffect(() => {
    try {
      // Use window.location directly to avoid router dependencies and loops
      const currentUrl = new URL(window.location.href);
      const searchParams = currentUrl.searchParams;
      const trackingParams = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'fbclid', 'gclid'];
      
      const hasTrackingParams = trackingParams.some(param => searchParams.has(param));
      
      if (hasTrackingParams) {
        trackingParams.forEach(param => searchParams.delete(param));
        
        // Construct new URL without the tracking params
        const newUrl = `${currentUrl.pathname}${searchParams.toString() ? '?' + searchParams.toString() : ''}${currentUrl.hash}`;
        
        // Replace current history entry without triggering a reload or router navigation
        window.history.replaceState(window.history.state, '', newUrl);
      }
    } catch (error) {
      console.error('Error stripping tracking parameters:', error);
    }
  }, []); // Run only once on component mount

  // The other pages are fetched quietly once this one is up, so opening them is instant.
  useEffect(preloadPagesWhenIdle, []);

  // A new page starts at the top once the old one has gone (onExitComplete); a new chapter does so at once.
  useEffect(() => { if (pathname.startsWith('/bible')) scrollToTop(); }, [pathname]);

  // Event covers can change while someone watches the About slideshow.
  const refreshEvents = events.refresh;
  useEffect(() => {
    if (pathname !== '/about') return undefined;
    const id = setInterval(() => refreshEvents({ latest: false }), 5 * 60 * 1000);
    return () => clearInterval(id);
  }, [pathname, refreshEvents]);

  // Gallery page: the uploaded photos first, then every event photo (newest event first).
  const galleryPageItems = useMemo(() => {
    const seen = new Set(galleryImages.map((item) => item.id));
    const fromEvents = eventPhotos
      .filter((photo) => !seen.has(`event-${photo.id}`))
      .map((photo) => ({
        id: `event-${photo.id}`,
        url: photo.url,
        thumbnail: photo.thumbnail,
        fallbackUrl: photo.fallbackUrl,
        type: 'image',
        alt: photo.eventTitle ? `${photo.eventTitle}` : 'Event photo',
        caption: photo.eventTitle || '',
      }));
    return [...galleryImages, ...fromEvents];
  }, [galleryImages, eventPhotos]);

  // About page photo list. Order is stable (seeded per session) so photos that arrive
  // later are slotted in without reshuffling or jumping away from the one on screen.
  const aboutPhotos = useMemo(() => {
    const seed = Number(sessionStorage.getItem('lhag-about-seed')) || (() => {
      const v = Math.floor(Math.random() * 1e9);
      sessionStorage.setItem('lhag-about-seed', String(v));
      return v;
    })();
    const rank = (key) => {
      let h = seed;
      for (let i = 0; i < key.length; i += 1) h = Math.imul(h ^ key.charCodeAt(i), 2654435761);
      return (h ^ (h >>> 15)) >>> 0;
    };
    const seen = new Set();
    const list = [];
    const add = (url, backup) => {
      if (!url) return;
      const id = extractDriveFileId(url);
      const key = id || url;
      if (seen.has(key)) return;
      seen.add(key);
      list.push(id
        ? { key, src: `https://drive.google.com/thumbnail?sz=w1600&id=${id}`, fallback: `https://lh3.googleusercontent.com/d/${id}=w1600` }
        : { key, src: url, fallback: backup && backup !== url ? backup : '' });
    };
    HERO_IMAGES.forEach((url) => add(url));
    galleryImages.forEach((it) => { if (it?.type !== 'video') add(it?.url || it?.thumbnail, it?.thumbnail); });
    eventPhotos.forEach((it) => { if (it?.type !== 'video') add(it?.url || it?.fallbackUrl || it?.thumbnail, it?.thumbnail); });
    events.data.forEach((ev) => add(ev?.image_url));
    return list.sort((a, b) => rank(a.key) - rank(b.key));
  }, [events.data, galleryImages, eventPhotos]);

  const homeElement = (
    <HomePage
      announcements={announcements.data}
      isAnnouncementsLoading={announcements.loading}
      events={events.data}
      sermons={sermons.data}
      activeBibleStudy={bibleStudy.data}
      galleryItems={galleryImages}
      heroImages={HERO_IMAGES}
      onPoster={openPoster}
    />
  );

  return (
    <div className="site">
      {!isAdminRoute && <SceneLayer route={sceneRouteFor(pathname)} />}
      <Loader />
      {!isPromiseRoute && <Nav />}

      <main>
        <AnimatePresence mode="wait" onExitComplete={scrollToTop}>
          <motion.div key={pageKey} {...pageTransition}>
            <Routes location={location}>
              <Route path="/" element={homeElement} />
              <Route path="/home" element={homeElement} />
              <Route path="/knowgod" element={<KnowGodPage />} />
              <Route path="/learn" element={<Suspense fallback={waiting('Opening the story')}><LearnPage /></Suspense>} />
              {STORIES.map((s) => <Route key={s.slug} path={`/learn/${s.slug}`} element={<Suspense fallback={waiting('Opening the story')}><StoryPage key={s.slug} story={s} /></Suspense>} />)}
              <Route path="/bible/:book?/:chapter?" element={<Suspense fallback={waiting('Opening the Bible')}><BiblePage /></Suspense>} />
              <Route path="/promise" element={<Suspense fallback={waiting('Opening the promise verses')}><PromisePage /></Suspense>} />
              <Route path="/media" element={<MediaPage sermons={sermons.data} loading={sermons.loading} />} />
              <Route path="/announcements" element={<AnnouncementsPage announcements={announcements.data} loading={announcements.loading} onPoster={openPoster} />} />
              <Route path="/events" element={<EventsPage events={events.data} loading={events.loading} />} />
              <Route path="/events/:eventId" element={<EventDetailPage events={events.data} />} />
              <Route path="/gallery" element={<GalleryPage items={galleryPageItems} loading={gallery.loading || (eventAlbums.loading && galleryPageItems.length === 0)} loadingMore={eventAlbums.loading} />} />
              <Route path="/about" element={<AboutPage photos={aboutPhotos} />} />
              <Route path="/give" element={<GivePage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route
                path="/admin"
                element={(
                  <Suspense fallback={waiting('Opening the admin panel')}>
                    <AdminPage fetchAnnouncements={announcements.refresh} fetchEvents={events.refresh} fetchBibleStudy={bibleStudy.refresh} fetchGallery={gallery.refresh} onPoster={openPoster} />
                  </Suspense>
                )}
              />
              <Route
                path="*"
                element={(
                  <header className="page-hero container">
                    <span className="eyebrow"><span className="eyebrow-dot" />404</span>
                    <h1 className="h-page">Lost? <span className="serif-accent">So were we, once.</span></h1>
                    <p className="lead">This page doesn’t exist, but hope does. Let’s get you home.</p>
                    <div className="hero-actions"><Button to="/">Back home</Button></div>
                  </header>
                )}
              />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </main>

      {!isAdminRoute && !isPromiseRoute && <Footer />}

      <PosterOverlay
        open={poster.open}
        data={poster}
        loading={poster.loading}
        onLoaded={() => setPoster((p) => ({ ...p, loading: false }))}
        onClose={closePoster}
      />
    </div>
  );
};

// Main App component with Router
const App = () => {
  return (
    <Router
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true
      }}
    >
      <AppContent />
    </Router>
  );
};

export default App;
