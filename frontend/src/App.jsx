import React, { useState, useEffect, useRef, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import './App.css';
import './site/site.css';
import { BackgroundBeamsWithCollision } from './components/ui/shadcn-io/background-beams-with-collision';
import {
  COUNTRIES, ANNOUNCEMENT_ICONS, getIconComponent, SUBJECT_OPTIONS, MEDIA_TYPE_OPTIONS, EVENT_CATEGORY_OPTIONS,
} from './constants';
import {
  extractDriveFileId, extractDriveFolderId, convertDriveToEmbedUrl, getDriveThumbnail, getDriveFolderEmbedUrl,
} from './site/lib/drive';
import SceneLayer from './site/three/SceneLayer';
import { Nav, Footer, Loader, Cursor, SmoothScroll, PosterOverlay, scrollToTop } from './site/ui/chrome';
import { Button } from './site/ui/motion';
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

// API Base URL - use environment variable or fallback to localhost
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8001';

import { 
  Home, 
  BookOpen, 
  Video,  // Added Video icon for media
  Info, 
  Calendar, 
  Heart, 
  Phone, 
  Cross,
  PartyPopper,
  Megaphone,
  Users,
  Moon,
  Star,
  MapPin,
  Image as ImageIcon,
  Mail,
  MessageCircle,
  MessageSquare,
  ChevronDown,
  Clock,
  Map as MapIcon,
  Church,
  Sparkles,
  HandHeart,
  Settings,
  Shield,
  Edit,
  Trash2,
  Plus,
  LogOut,
  Play,
  ExternalLink,
  Eye,
  EyeOff,
  Youtube,
  Instagram,
  Facebook,
  CreditCard,
  Building,
  Copy,
  Wallet,
  FileText,
  Gift,
  Target,
  Globe,
  Quote,
  CheckCircle,
  ArrowRight,
  X
} from 'lucide-react';


// Main component that will contain all the routing logic
const AppContent = () => {
  const getTodayDate = () => new Date().toISOString().split('T')[0];
  const openPosterOverlay = (url, title = 'Announcement Poster', thumbnailUrl = '') => {
    if (!url) return;
    setPosterOverlayData({ url, title, thumbnailUrl: thumbnailUrl || url });
    setIsPosterOverlayLoading(true);
    setIsPosterOverlayOpen(true);
  };

  const closePosterOverlay = () => {
    setIsPosterOverlayOpen(false);
  };
  const [isLoading, setIsLoading] = useState(true);
  const [isMediaLoading, setIsMediaLoading] = useState(true);
  const [isEventsLoading, setIsEventsLoading] = useState(true);
  const [isAnnouncementsLoading, setIsAnnouncementsLoading] = useState(true);

  // Main Gallery State
  const [mainGalleryItems, setMainGalleryItems] = useState([]);
  const [isMainGalleryLoading, setIsMainGalleryLoading] = useState(true);

  // Poster overlay state
  const [isPosterOverlayOpen, setIsPosterOverlayOpen] = useState(false);
  const [posterOverlayData, setPosterOverlayData] = useState({ url: '', title: '', thumbnailUrl: '' });
  const [isPosterOverlayLoading, setIsPosterOverlayLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const isAboutActive = location.pathname === '/about' || location.pathname.startsWith('/about/');
  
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
  

  // Contact form state
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    countryCode: '+968',
    phone: '',
    subject: '',
    message: ''
  });
  
  // Country dropdown state
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false);
  const [countrySearchTerm, setCountrySearchTerm] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');
  
  // Subject dropdown state
  const [isSubjectDropdownOpen, setIsSubjectDropdownOpen] = useState(false);
  
  // Admin dropdown states
  const [isAnnouncementIconDropdownOpen, setIsAnnouncementIconDropdownOpen] = useState(false);
  const [isEditAnnouncementIconDropdownOpen, setIsEditAnnouncementIconDropdownOpen] = useState(false);
  const [isMediaTypeDropdownOpen, setIsMediaTypeDropdownOpen] = useState(false);
  const [isEditMediaTypeDropdownOpen, setIsEditMediaTypeDropdownOpen] = useState(false);
  const [isEventCategoryDropdownOpen, setIsEventCategoryDropdownOpen] = useState(false);
  const [isEditEventCategoryDropdownOpen, setIsEditEventCategoryDropdownOpen] = useState(false);
  


  // Admin panel state
  const [adminToken, setAdminToken] = useState(localStorage.getItem('adminToken'));
  const [adminLoginLoading, setAdminLoginLoading] = useState(false);
  const [adminCredentials, setAdminCredentials] = useState({
    username: '',
    password: ''
  });
  const [contactMessages, setContactMessages] = useState([]);
  const [adminSermons, setAdminSermons] = useState([]);
  const [adminEvents, setAdminEvents] = useState([]);
  const [adminAnnouncements, setAdminAnnouncements] = useState([]);
  const [adminGalleryItems, setAdminGalleryItems] = useState([]);
  const [galleryUploadFiles, setGalleryUploadFiles] = useState([]);
  const [galleryUploadCaption, setGalleryUploadCaption] = useState('');
  const [galleryUploadMessage, setGalleryUploadMessage] = useState('');
  const [isGalleryUploading, setIsGalleryUploading] = useState(false);
  const [editingCaptionId, setEditingCaptionId] = useState(null);
  const [editingCaptionValue, setEditingCaptionValue] = useState('');
  const [isSavingCaption, setIsSavingCaption] = useState(false);
  const [captionError, setCaptionError] = useState('');
  const [announcementPosterFile, setAnnouncementPosterFile] = useState(null);
  const [editAnnouncementPosterFile, setEditAnnouncementPosterFile] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [newAnnouncement, setNewAnnouncement] = useState({
    title: '',
    content: '',
    date: getTodayDate(),
    event_date: '',
    event_id: '',
    poster_url: '',
    poster_thumbnail_url: '',
    poster_provider: '',
    poster_provider_key: '',
    icon: 'Megaphone'
  });
  const [editingAnnouncement, setEditingAnnouncement] = useState(null);
  const [editAnnouncementData, setEditAnnouncementData] = useState({
    title: '',
    content: '',
    date: '',
    event_date: '',
    event_id: '',
    poster_url: '',
    poster_thumbnail_url: '',
    poster_provider: '',
    poster_provider_key: '',
    icon: 'Megaphone'
  });

  const startEditCaption = (id, currentCaption) => {
    setEditingCaptionId(id);
    setEditingCaptionValue(currentCaption);
    setCaptionError('');
  };

  const cancelEditCaption = () => {
    setEditingCaptionId(null);
    setEditingCaptionValue('');
    setCaptionError('');
  };

  const handleSaveCaption = async (e, id) => {
    e.preventDefault();
    if (!adminToken) return;
    setIsSavingCaption(true);
    setCaptionError('');
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/gallery/${id}/caption`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({ caption: editingCaptionValue })
      });
      if (response.ok) {
        setAdminGalleryItems((prev) => prev.map(img => img.id === id ? { ...img, caption: editingCaptionValue } : img));
        cancelEditCaption();
      } else {
        setCaptionError('Failed to update caption');
      }
    } catch (error) {
      setCaptionError('Error updating caption');
    } finally {
      setIsSavingCaption(false);
    }
  };

  // Bible Study States
  const [activeBibleStudy, setActiveBibleStudy] = useState(null);
  const [adminBibleStudies, setAdminBibleStudies] = useState([]);
  const [newBibleStudy, setNewBibleStudy] = useState({
    date: '',
    topic: '',
    topic_alternate: '',
    leader: '',
    meet_link: '',
    meet_code: '',
    time_description: 'Gulf time : 8.00 pm | IST : 9.30 pm | London: 4.00 pm | New york: 11.00 am'
  });
  const [editingBibleStudy, setEditingBibleStudy] = useState(null);
  const [editBibleStudyData, setEditBibleStudyData] = useState({
    date: '',
    topic: '',
    topic_alternate: '',
    leader: '',
    meet_link: '',
    meet_code: '',
    time_description: ''
  });
  const [newSermon, setNewSermon] = useState({
    title: '',
    description: '',
    video_url: '',
    audio_url: '',
    name: '',  // Changed from 'pastor' to 'name'
    date: '',
    scripture: '',
    duration: '',
    type: 'video' // 'video' or 'audio'
  });
  const [editingMedia, setEditingMedia] = useState(null);
  const [editMediaData, setEditMediaData] = useState({
    title: '',
    description: '',
    video_url: '',
    audio_url: '',
    name: '',
    date: '',
    scripture: '',
    duration: '',
    type: 'video'
  });
  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    category: 'service',
    registration_required: false,
    contact_info: '',
    gallery_folder_url: '',
    image_url: ''
  });
  const [editingEvent, setEditingEvent] = useState(null);
  const [editEventData, setEditEventData] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    category: 'service',
    registration_required: false,
    contact_info: '',
    gallery_folder_url: '',
    image_url: ''
  });

  // Public sermons state
  const [sermons, setSermons] = useState([]);

  // Public events state
  const [events, setEvents] = useState([]);

  // Auto-extraction state
  const [isAutoExtracting, setIsAutoExtracting] = useState(false);

  // Contact form ref for scrolling
  const contactFormRef = useRef(null);
  const bibleStudyRef = useRef(null);

  // Logout confirmation modal state
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // Authentication error state
  const [authError, setAuthError] = useState('');

  // Auto-switching images for home page (using local images)
  const heroImages = [
    '/images/hero/hero-1.jpg',
    '/images/hero/hero-2.jpg', 
    '/images/hero/hero-3.jpg'
  ];

  const localGalleryModules = import.meta.glob('./assets/gallery/*.{png,jpg,jpeg,svg,webp}', { eager: true });
  const localGalleryImages = Object.values(localGalleryModules).map((module) => module.default);

  // About page photo canvas state
  const [aboutImagePool, setAboutImagePool] = useState([]);
  const [aboutImageIndex, setAboutImageIndex] = useState(0);
  const [aboutImageLoading, setAboutImageLoading] = useState(true);
  const [aboutImageSrc, setAboutImageSrc] = useState('');
  const [aboutImageFallbackSrc, setAboutImageFallbackSrc] = useState('');
  const [aboutImageAspect, setAboutImageAspect] = useState(16 / 10);
  const [aboutLoadedUrls, setAboutLoadedUrls] = useState(new Set());
  const [aboutFailedUrls, setAboutFailedUrls] = useState(new Set());
  const [aboutDriveGalleryItems, setAboutDriveGalleryItems] = useState([]);
  const aboutPreloadCacheRef = useRef(new Map());

  // Authentication utility functions
  const isTokenExpired = (token) => {
    if (!token) return true;
    try {
      // Validate token format first
      if (!token.includes('.') || token.split('.').length !== 3) {
        console.error('Token format invalid:', token);
        return true;
      }
      
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Date.now() / 1000;
      const expirationTime = payload.exp;
      
      // Add 30 seconds buffer to account for minor time differences
      const timeUntilExpiry = expirationTime - currentTime;
      const isExpired = timeUntilExpiry <= 30; // 30-second buffer
      
      return isExpired;
    } catch (error) {
      console.error('Error parsing token:', error);
      return true;
    }
  };

  const handleTokenExpired = (reason = 'Session expired') => {
    setAdminToken(null);
    localStorage.removeItem('adminToken');
    // Clear any other sensitive data
    setContactMessages([]);
    setAdminSermons([]);
    setAdminEvents([]);
    setAdminAnnouncements([]);
    
    // Show user-friendly message
    if (reason === 'Session expired') {
      setAuthError('Your session has expired. Please log in again.');
    } else if (reason === 'Inactivity') {
      setAuthError('You have been logged out due to inactivity. Please log in again.');
    }
  };

  const validateTokenAndLogout = () => {
    // Use adminToken state first, fallback to localStorage
    const tokenToCheck = adminToken || localStorage.getItem('adminToken');
    
    if (tokenToCheck && isTokenExpired(tokenToCheck)) {
      handleTokenExpired();
      return false;
    }
    return !!tokenToCheck; // Return true only if we have a token
  };

  const normalizeDriveImageUrl = (url) => {
    if (!url) return null;
    if (url.includes('drive.google.com')) {
      const fileId = extractDriveFileId(url);
      if (fileId) {
        return `https://drive.google.com/uc?export=view&id=${fileId}`;
      }
    }
    return url;
  };

  const normalizeEventImageUrl = (url) => normalizeDriveImageUrl(url);

  const shuffleArray = (items) => {
    const list = [...items];
    for (let i = list.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };

  const buildAboutImageEntry = (url, fallbackUrl, source) => {
    const primary = normalizeDriveImageUrl(url);
    const fallback = normalizeDriveImageUrl(fallbackUrl);
    const resolved = primary || fallback;
    if (!resolved) return null;
    return {
      url: resolved,
      fallbackUrl: fallback && fallback !== resolved ? fallback : null,
      source
    };
  };

  const buildAboutImagePool = () => {
    const pool = [];

    heroImages.forEach((url) => {
      const entry = buildAboutImageEntry(url, null, 'hero');
      if (entry) pool.push(entry);
    });

    localGalleryImages.forEach((url) => {
      const entry = buildAboutImageEntry(url, null, 'site');
      if (entry) pool.push(entry);
    });

    mainGalleryItems.forEach((item) => {
      if (item?.type === 'video') return;
      const entry = buildAboutImageEntry(item?.url, item?.fallbackUrl || item?.thumbnail, 'gallery');
      if (entry) pool.push(entry);
    });

    aboutDriveGalleryItems.forEach((item) => {
      if (item?.type === 'video') return;
      const entry = buildAboutImageEntry(item?.url || item?.fallbackUrl, item?.fallbackUrl, 'event-gallery');
      if (entry) pool.push(entry);
    });

    events.forEach((eventItem) => {
      const imageUrl = normalizeEventImageUrl(eventItem?.image_url);
      const entry = buildAboutImageEntry(imageUrl, null, 'event');
      if (entry) pool.push(entry);
    });

    const unique = [];
    const seen = new Set();
    pool.forEach((item) => {
      if (!item?.url || seen.has(item.url)) return;
      seen.add(item.url);
      unique.push(item);
    });

    return shuffleArray(unique);
  };

  useEffect(() => {
    if (!isAboutActive) {
      setAboutDriveGalleryItems([]);
      return;
    }

    const fetchAboutDriveGalleries = async () => {
      const eventsWithFolders = (events || []).filter((eventItem) =>
        extractDriveFolderId(eventItem?.gallery_folder_url)
      );

      if (eventsWithFolders.length === 0) {
        setAboutDriveGalleryItems([]);
        return;
      }

      try {
        const results = await Promise.all(
          eventsWithFolders.map(async (eventItem) => {
            try {
              const response = await fetch(`${API_BASE_URL}/api/events/${eventItem.id}/gallery`);
              if (!response.ok) return [];
              const result = await response.json();
              return result.data || [];
            } catch (error) {
              console.warn('Failed to fetch event gallery for about slider:', eventItem.id, error);
              return [];
            }
          })
        );

        const files = results.flat().filter((file) =>
          file?.type === 'image' || file?.mimeType?.startsWith('image/')
        );

        const unique = new Map();
        files.forEach((file) => {
          const key = file?.id || file?.url || file?.thumbnail;
          if (!key || unique.has(key)) return;
          unique.set(key, file);
        });

        setAboutDriveGalleryItems(Array.from(unique.values()));
      } catch (error) {
        console.error('Failed to build about gallery pool from Drive folders:', error);
        setAboutDriveGalleryItems([]);
      }
    };

    fetchAboutDriveGalleries();
  }, [events, isAboutActive]);

  // Session timeout management
  const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes in milliseconds
  const [lastActivity, setLastActivity] = useState(Date.now());
  const [sessionTimeoutId, setSessionTimeoutId] = useState(null);

  const resetSessionTimeout = () => {
    setLastActivity(Date.now());
    if (sessionTimeoutId) {
      clearTimeout(sessionTimeoutId);
    }
    
    if (adminToken) {
      const timeoutId = setTimeout(() => {
        handleTokenExpired('Inactivity');
      }, SESSION_TIMEOUT);
      setSessionTimeoutId(timeoutId);
    }
  };

  // Track user activity for session management
  useEffect(() => {
    const handleUserActivity = () => {
      if (adminToken) {
        resetSessionTimeout();
      }
    };

    // Add event listeners for user activity
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    events.forEach(event => {
      document.addEventListener(event, handleUserActivity, { passive: true });
    });

    // Initial session timeout setup
    if (adminToken) {
      resetSessionTimeout();
    }

    return () => {
      events.forEach(event => {
        document.removeEventListener(event, handleUserActivity);
      });
      if (sessionTimeoutId) {
        clearTimeout(sessionTimeoutId);
      }
    };
  }, [adminToken]);


  useEffect(() => {
    if (!isAboutActive) {
      const fallback = heroImages
        .map((url) => buildAboutImageEntry(url, null, 'hero'))
        .filter(Boolean)
        .slice(0, 1);
      setAboutImagePool(fallback);
      setAboutImageIndex(0);
      return;
    }

    const pool = buildAboutImagePool();
    if (pool.length === 0) {
      const fallback = heroImages
        .map((url) => buildAboutImageEntry(url, null, 'hero'))
        .filter(Boolean);
      setAboutImagePool(fallback);
      setAboutImageIndex(0);
      return;
    }

    setAboutImagePool(pool);
    setAboutImageIndex(0);
  }, [events, mainGalleryItems, aboutDriveGalleryItems, isAboutActive]);

  useEffect(() => {
    if (!isAboutActive) return;
    if (aboutImagePool.length === 0) return;

    aboutImagePool.forEach((item) => {
      const candidates = [item?.url, item?.fallbackUrl].filter(Boolean);
      candidates.forEach((src) => {
        if (aboutPreloadCacheRef.current.has(src)) return;

        const img = new window.Image();
        aboutPreloadCacheRef.current.set(src, { status: 'loading' });

        img.onload = () => {
          aboutPreloadCacheRef.current.set(src, {
            status: 'loaded',
            width: img.naturalWidth,
            height: img.naturalHeight
          });
          setAboutLoadedUrls((prev) => {
            const next = new Set(prev);
            next.add(src);
            return next;
          });
        };

        img.onerror = () => {
          aboutPreloadCacheRef.current.set(src, { status: 'error' });
          setAboutFailedUrls((prev) => {
            const next = new Set(prev);
            next.add(src);
            return next;
          });
        };

        img.src = src;
      });
    });
  }, [aboutImagePool, isAboutActive]);

  useEffect(() => {
    if (aboutImagePool.length === 0) {
      setAboutImageSrc('');
      setAboutImageFallbackSrc('');
      setAboutImageLoading(false);
      return;
    }

    const current = aboutImagePool[aboutImageIndex];
    if (!current) {
      setAboutImageSrc('');
      setAboutImageFallbackSrc('');
      setAboutImageLoading(false);
      return;
    }

    const primary = current.url;
    const fallback = current.fallbackUrl;
    const resolved = primary || fallback || '';

    setAboutImageSrc(resolved);
    setAboutImageFallbackSrc(primary && fallback && primary !== fallback ? fallback : '');

    const isReady = resolved ? aboutLoadedUrls.has(resolved) : false;
    setAboutImageLoading(!isReady);
  }, [aboutImageIndex, aboutImagePool, aboutLoadedUrls]);

  useEffect(() => {
    if (!aboutImageSrc) return;
    const meta = aboutPreloadCacheRef.current.get(aboutImageSrc);
    if (meta?.width && meta?.height) {
      setAboutImageAspect(meta.width / meta.height);
    }
  }, [aboutImageSrc]);

  useEffect(() => {
    if (!isAboutActive) return;
    if (aboutImagePool.length <= 1) return;

    let isVisible = document.visibilityState === 'visible';
    const handleVisibility = () => {
      isVisible = document.visibilityState === 'visible';
    };

    const interval = setInterval(() => {
      if (!isVisible) return;
      setAboutImageIndex((prev) => (prev + 1) % aboutImagePool.length);
    }, 6500);

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [aboutImagePool.length, isAboutActive]);

  // Form handling functions
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Custom country dropdown functions
  const handleCountrySelect = (countryCode) => {
    setFormData(prev => ({ ...prev, countryCode }));
    setIsCountryDropdownOpen(false);
    setCountrySearchTerm('');
  };

  // Custom subject dropdown functions
  const handleSubjectSelect = (subjectValue) => {
    setFormData(prev => ({ ...prev, subject: subjectValue }));
    setIsSubjectDropdownOpen(false);
  };

  // Custom announcement icon dropdown functions
  const handleAnnouncementIconSelect = (iconName) => {
    setNewAnnouncement(prev => ({ ...prev, icon: iconName }));
    setIsAnnouncementIconDropdownOpen(false);
  };

  // Custom media type dropdown functions
  const handleMediaTypeSelect = (mediaType) => {
    setNewSermon(prev => ({ ...prev, type: mediaType }));
    setIsMediaTypeDropdownOpen(false);
  };

  // Custom event category dropdown functions
  const handleEventCategorySelect = (category) => {
    setNewEvent(prev => ({ ...prev, category: category }));
    setIsEventCategoryDropdownOpen(false);
  };

  const handleCountrySearch = (e) => {
    const searchTerm = e.target.value.toLowerCase();
    setCountrySearchTerm(searchTerm);
    
    // Find first country that starts with the search term
    const matchedCountry = COUNTRIES.find(country => 
      country.name.toLowerCase().startsWith(searchTerm)
    );
    if (matchedCountry) {
      setFormData(prev => ({ ...prev, countryCode: matchedCountry.code }));
    }
  };

  // Filter countries based on search term
  const getFilteredCountries = () => {
    if (!countrySearchTerm) return COUNTRIES;
    return COUNTRIES.filter(country => 
      country.name.toLowerCase().includes(countrySearchTerm.toLowerCase())
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitMessage('');

    try {
      // Map frontend field names to backend/database field names
      const contactData = {
        fullname: formData.fullName,
        email: formData.email,
        countrycode: formData.countryCode,
        phone: formData.phone,
        subject: formData.subject,
        message: formData.message,
        contact_permission: false
      };

      const response = await fetch(`${API_BASE_URL}/api/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(contactData),
      });

      if (response.ok) {
        setSubmitMessage('Message sent successfully! We will get back to you soon.');
        setFormData({
          fullName: '',
          email: '',
          countryCode: '+968',
          phone: '',
          subject: '',
          message: ''
        });
        
        // Professional scroll behavior - scroll to top of form with proper offset
        setTimeout(() => {
          if (contactFormRef.current) {
            const headerHeight = 80; // Account for fixed header
            const elementTop = contactFormRef.current.getBoundingClientRect().top + window.pageYOffset;
            const offsetPosition = elementTop - headerHeight;
            
            window.scrollTo({
              top: offsetPosition,
              behavior: 'smooth'
            });
          }
        }, 100); // Small delay to ensure DOM updates
        
        // Auto-clear success message after 8 seconds (modern UX pattern)
        setTimeout(() => {
          setSubmitMessage('');
        }, 8000);
      } else {
        setSubmitMessage('Failed to send message. Please try again.');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setSubmitMessage('Error sending message. Please check your connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    // Simulate loading and show content
    setTimeout(() => {
      setIsLoading(false);
    }, 1600);
    
    // Fetch sermons and events on component mount
    fetchSermons();
    fetchEvents();
    fetchAnnouncements();
    fetchBibleStudy();
    fetchGallery();
  }, []);

  useEffect(() => {
    if (location.pathname !== '/about') return;

    fetchEvents();
    const intervalId = setInterval(() => {
      fetchEvents();
    }, 5 * 60 * 1000);

    return () => clearInterval(intervalId);
  }, [location.pathname]);

  useEffect(() => {
    if (!isPosterOverlayOpen) {
      document.body.style.overflow = 'unset';
      return;
    }

    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        closePosterOverlay();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPosterOverlayOpen]);

  // Fetch admin data when adminToken is available
  useEffect(() => {
    if (adminToken) {
      fetchContactMessages();
      fetchAdminSermons();
      fetchAdminEvents();
      fetchAdminAnnouncements();
      fetchAdminBibleStudies();
      fetchAdminGallery();
    }
  }, [adminToken]);

  // Validate token on app load
  useEffect(() => {
    const storedToken = localStorage.getItem('adminToken');
    if (storedToken) {
      if (isTokenExpired(storedToken)) {

        localStorage.removeItem('adminToken');
        setAdminToken(null);
      } else {

        setAdminToken(storedToken);
      }
    }
  }, []); // Run only once on mount

  // Fetch public media
  const fetchSermons = async () => {
    setIsMediaLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/media`);
      if (response.ok) {
        const result = await response.json();
        setSermons(result.success ? result.data : []);
      }
    } catch (error) {
      console.error('Failed to fetch sermons:', error);
      setSermons([]);
    } finally {
      setIsMediaLoading(false);
    }
  };

  // Fetch public events
  const fetchEvents = async () => {
    setIsEventsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/events`);
      if (response.ok) {
        const result = await response.json();
        setEvents(result.success ? result.data : []);
      }
    } catch (error) {
      console.error('Failed to fetch events:', error);
      setEvents([]);
    } finally {
      setIsEventsLoading(false);
    }
  };

  // Fetch public announcements
  const fetchAnnouncements = async () => {
    setIsAnnouncementsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/announcements`);
      if (response.ok) {
        const result = await response.json();
        setAnnouncements(result.success ? result.data : []);
      }
    } catch (error) {
      console.error('Failed to fetch announcements:', error);
      setAnnouncements([]);
    } finally {
      setIsAnnouncementsLoading(false);
    }
  };

  // Fetch public gallery
  const fetchGallery = async () => {
    setIsMainGalleryLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/gallery`);
      if (response.ok) {
        const result = await response.json();
        const items = (result.success ? result.data : []).map((item, index) => ({
          id: item.id || index,
          url: normalizeDriveImageUrl(item.public_url) || item.public_url,
          thumbnail: normalizeDriveImageUrl(item.thumbnail_url) || normalizeDriveImageUrl(item.public_url) || item.public_url,
          fallbackUrl: normalizeDriveImageUrl(item.public_url) || item.public_url,
          type: item.mime_type && item.mime_type.startsWith('video/') ? 'video' : 'image',
          alt: item.caption || `Gallery item ${index + 1}`,
          caption: item.caption || ''
        }));
        setMainGalleryItems(items);
      } else {
        setMainGalleryItems([]);
      }
    } catch (error) {
      console.error('Failed to fetch gallery:', error);
      setMainGalleryItems([]);
    } finally {
      setIsMainGalleryLoading(false);
    }
  };

  // Fetch Bible Study
  const fetchBibleStudy = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/bible-study`);
      if (response.ok) {
        const result = await response.json();
        setActiveBibleStudy(result.success ? result.data : null);
      }
    } catch (error) {
      console.error('Failed to fetch bible study:', error);
      setActiveBibleStudy(null);
    }
  };

  // Utility function to check if announcement is new (less than 3 days old)
  const isNewAnnouncement = (dateString) => {
    const now = new Date();
    const announcementDate = new Date(dateString);
    const diffInDays = Math.floor((now - announcementDate) / (1000 * 60 * 60 * 24));
    return diffInDays <= 3;
  };

  // Auto-extract title and description from video URL
  const autoExtractFromURL = async (url) => {
    if (!url || !url.trim()) return;


    setIsAutoExtracting(true);

    try {
      let title = '';
      let description = '';

      if (url.includes('youtube.com') || url.includes('youtu.be')) {
        // Extract video ID
        let videoId = '';
        if (url.includes('youtube.com/watch?v=')) {
          videoId = url.split('watch?v=')[1].split('&')[0];
        } else if (url.includes('youtu.be/')) {
          videoId = url.split('youtu.be/')[1].split('?')[0];
        }



        if (videoId) {
          try {


            
            // Call our backend endpoint for YouTube extraction
            const response = await fetch(`${API_BASE_URL}/api/extract-youtube`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ url: url })
            });
            
            if (response.ok) {
              const result = await response.json();

              
              if (result.success && result.data) {
                title = result.data.title || '';
                description = result.data.description || '';
                const extractedDate = result.data.date || '';
                
                const extractedDuration = result.data.duration || '';
                




                
                // Update the form with extracted data
                setTimeout(() => {
                  setNewSermon(prev => ({
                    ...prev,
                    title: title,
                    video_url: url,
                    audio_url: '', // Clear audio URL when setting video
                    description: description,
                    date: extractedDate,
                    duration: extractedDuration,
                    type: 'video' // Ensure type is set to video for auto-extracted content
                  }));
                }, 100);
              } else {

              }
            } else {
              const errorData = await response.json();


            }
          } catch (error) {

          }
        }
      } else if (url.includes('vimeo.com')) {
        const vimeoId = url.split('vimeo.com/')[1]?.split('/')[0];
        if (vimeoId) {
          try {
            const response = await fetch(`https://vimeo.com/api/oembed.json?url=https://vimeo.com/${vimeoId}`, {
              mode: 'cors'
            });
            
            if (response.ok) {
              const data = await response.json();

              title = data.title || '';
              description = `A sermon from ${data.author_name || 'Living Hope AG'}. Watch this inspiring message.`;
              
              // Vimeo oEmbed includes upload_date in some cases
              let extractedDate = '';
              if (data.upload_date) {
                extractedDate = data.upload_date.split('T')[0]; // Convert to YYYY-MM-DD
              } else {
                // Look for date in title like YouTube
                const dateMatch = data.title?.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/);
                if (dateMatch) {
                  const [, month, day, year] = dateMatch;
                  const fullYear = year.length === 2 ? `20${year}` : year;
                  extractedDate = `${fullYear}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
                } else {

                }
              }
              
              // Update date field
              if (extractedDate) {
                setTimeout(() => {
                  setNewSermon(prev => ({
                    ...prev,
                    date: extractedDate
                  }));
                }, 500);
              }
            }
          } catch (error) {

            // Don't use fallback values - let user fill manually
          }
        }
      }

      // Update fields if we got data or use defaults
      if (title) {

        setNewSermon(prev => ({
          ...prev,
          title: title,
          description: description || prev.description
        }));
      }
    } catch (error) {

    } finally {
      setIsAutoExtracting(false);
    }
  };



  // Check if current path is admin for special handling
  const isAdminPath = location.pathname === '/admin';

  // Helper function to convert YouTube URLs to embed format
  const getEmbedUrl = (url) => {
    if (!url) return '';
    
    // Handle YouTube URLs
    if (url.includes('youtube.com/watch?v=')) {
      const videoId = url.split('watch?v=')[1].split('&')[0];
      return `https://www.youtube.com/embed/${videoId}`;
    }
    if (url.includes('youtu.be/')) {
      const videoId = url.split('youtu.be/')[1].split('?')[0];
      return `https://www.youtube.com/embed/${videoId}`;
    }
    if (url.includes('youtube.com/embed/')) {
      return url; // Already in embed format
    }
    
    // Handle Google Drive URLs
    if (url.includes('drive.google.com')) {
      // Convert Google Drive sharing URL to preview URL
      if (url.includes('/file/d/')) {
        const fileId = url.match(/\/file\/d\/([a-zA-Z0-9-_]+)/)?.[1];
        if (fileId) {
          return `https://drive.google.com/file/d/${fileId}/preview`;
        }
      }
      // If already in preview format, return as is
      if (url.includes('/preview')) {
        return url;
      }
    }
    
    return url; // For other video platforms
  };

  // Check if URL can be embedded for direct playback
  const canEmbedVideo = (url) => {
    if (!url) return false;
    // Allow YouTube, Vimeo, and Google Drive for iframe embedding
    return url.includes('youtube.com') || 
           url.includes('youtu.be') || 
           url.includes('vimeo.com') ||
           url.includes('drive.google.com');
  };

  // Check if we should show thumbnail preview instead of direct embed
  const shouldShowThumbnailPreview = (url) => {
    if (!url) return false;
    // We're no longer using thumbnail preview - let Google Drive embed directly
    return false;
  };

  // Get direct link for external viewing
  const getDirectLink = (url) => {
    if (!url) return '';
    
    // For Google Drive, convert to direct view link
    if (url.includes('drive.google.com') && url.includes('/file/d/')) {
      const fileId = url.match(/\/file\/d\/([a-zA-Z0-9-_]+)/)?.[1];
      if (fileId) {
        return `https://drive.google.com/file/d/${fileId}/view`;
      }
    }
    
    return url;
  };

  // Get video thumbnail
  const getVideoThumbnail = (url) => {
    if (!url) return null;
    
    // YouTube thumbnail
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
      let videoId = '';
      if (url.includes('youtube.com/watch?v=')) {
        videoId = url.split('watch?v=')[1].split('&')[0];
      } else if (url.includes('youtu.be/')) {
        videoId = url.split('youtu.be/')[1].split('?')[0];
      }
      if (videoId) {
        return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
      }
    }
    
    // Google Drive thumbnail
    if (url.includes('drive.google.com') && url.includes('/file/d/')) {
      const fileId = url.match(/\/file\/d\/([a-zA-Z0-9-_]+)/)?.[1];
      if (fileId) {
        // Try multiple Google Drive thumbnail formats for better compatibility
        return `https://lh3.googleusercontent.com/d/${fileId}=s1920`;
      }
    }
    
    return null;
  };



  // Admin functions
  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setAuthError(''); // Clear any previous errors
    setAdminLoginLoading(true); // Start loading
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(adminCredentials)
      });

      if (response.ok) {
        const result = await response.json();
        const data = result.data; // Extract data from the success response wrapper
        
        // Log token details for debugging
        try {
          const payload = JSON.parse(atob(data.access_token.split('.')[1]));
          const currentTime = Date.now() / 1000;
          const expirationTime = payload.exp;
          const timeUntilExpiry = expirationTime - currentTime;
          




          
          // Only validate if token expires in less than 1 minute (very suspicious)
          if (timeUntilExpiry < 60) {
            setAuthError('Received token expires too soon. Please contact administrator.');
            return;
          }
        } catch (debugError) {
          console.error('Error parsing token for debug:', debugError);
        }
        
        setAdminToken(data.access_token);
        localStorage.setItem('adminToken', data.access_token);
        resetSessionTimeout(); // Start session timeout
        navigate('/admin');
        fetchContactMessages();
        fetchAdminSermons();
        setAdminCredentials({ username: '', password: '' });
      } else {
        const errorData = await response.json().catch(() => ({}));
        if (response.status === 401) {
          setAuthError('Invalid username or password');
        } else if (response.status === 429) {
          setAuthError('Too many login attempts. Please try again later.');
        } else {
          setAuthError(errorData.detail || 'Login failed. Please try again.');
        }
      }
    } catch (error) {
      console.error('Login error:', error);
      setAuthError('Unable to connect to server. Please check your internet connection and try again.');
    } finally {
      setAdminLoginLoading(false); // Stop loading in all cases
    }
  };

  const handleAdminLogout = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = () => {
    if (sessionTimeoutId) {
      clearTimeout(sessionTimeoutId);
      setSessionTimeoutId(null);
    }
    handleTokenExpired(); // Use the secure logout function
    setShowLogoutModal(false);
    navigate('/home');
  };

  const cancelLogout = () => {
    setShowLogoutModal(false);
  };

  const fetchContactMessages = async () => {
    if (!validateTokenAndLogout()) {

      return;
    }
    
    // Use the most current token
    const currentToken = adminToken || localStorage.getItem('adminToken');
    
    try {

      const response = await fetch(`${API_BASE_URL}/api/admin/contact-forms`, {
        headers: { 'Authorization': `Bearer ${currentToken}` }
      });
      if (response.ok) {
        const data = await response.json();

        setContactMessages(data.data || []);
      } else if (response.status === 401) {

        handleTokenExpired('Session expired');
      } else {
        console.error('Failed to fetch contact messages, status:', response.status);
      }
    } catch (error) {
      console.error('Failed to fetch contact messages:', error);
    }
  };

  const markMessageAsRead = async (messageId) => {
    if (!validateTokenAndLogout()) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/contact-forms/${messageId}/read`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      if (response.ok) {
        // Update the local state to mark message as read
        setContactMessages(prev => 
          prev.map(msg => 
            msg.id === messageId ? { ...msg, isread: true } : msg
          )
        );
      } else if (response.status === 401) {
        handleTokenExpired('Session expired');
      }
    } catch (error) {
      console.error('Failed to mark message as read:', error);
    }
  };

  const fetchAdminSermons = async () => {
    if (!adminToken) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/media`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });

      if (response.ok) {
        const data = await response.json();

        setAdminSermons(data.data || []);

      } else {
        console.error('Failed to fetch admin media, status:', response.status);
      }
    } catch (error) {
      console.error('Failed to fetch media', error);
    }
  };

  const fetchAdminGallery = async () => {
    if (!adminToken) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/gallery`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });

      if (response.ok) {
        const data = await response.json();
        setAdminGalleryItems(data.data || []);
      } else {
        console.error('Failed to fetch admin gallery, status:', response.status);
      }
    } catch (error) {
      console.error('Failed to fetch admin gallery', error);
    }
  };

  const handleAddSermon = async (e) => {
    e.preventDefault();
    if (!adminToken) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/media`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(newSermon)
      });

      if (response.ok) {
        setNewSermon({
          title: '',
          description: '',
          video_url: '',
          audio_url: '',
          name: '',
          date: '',
          scripture: '',
          duration: '',
          type: 'video'
        });
        fetchAdminSermons();
        alert('Sermon added successfully!');
      } else {
        alert('Failed to add sermon');
      }
    } catch (error) {
      alert('Error adding sermon');
    }
  };

  const deleteContactMessage = async (messageId) => {
    if (!adminToken || !confirm('Are you sure you want to delete this message?')) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/contact-messages/${messageId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      if (response.ok) {
        fetchContactMessages();
      }
    } catch (error) {
      alert('Failed to delete message');
    }
  };

  const generateWhatsAppLink = (message) => {
    // Use the phone number directly with country code (no auto-modification)
    // Format: Remove + and any spaces/dashes for WhatsApp URL
    const phoneNumber = ((message.countrycode || message.countryCode || '') + (message.phone || '')).replace(/[\s\-\+]/g, '');
    
    if (!phoneNumber) {
      return '#'; // Return dummy link if no phone number
    }
    
    // Create reply message template
    const fullName = message.fullname || message.fullName || 'there';
    const subject = message.subject || 'your inquiry';
    const messageText = message.message || '';
    
    const replyMessage = `Hi ${fullName}! 

Thank you for contacting Living Hope AG regarding "${subject}".

We received your message: "${messageText.substring(0, 100)}${messageText.length > 100 ? '...' : ''}"

We'd love to help you further. How can we assist you?

Blessings,
Living Hope AG Team`;

    // Generate WhatsApp URL
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(replyMessage)}`;
    
    return whatsappUrl;
  };

  const deleteSermon = async (sermonId) => {
    if (!adminToken || !confirm('Are you sure you want to delete this media?')) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/media/${sermonId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      if (response.ok) {
        fetchAdminSermons();
      }
    } catch (error) {
      alert('Failed to delete sermon');
    }
  };

  const handleGalleryFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    setGalleryUploadFiles(files);
    setGalleryUploadMessage('');
  };

  const handleGalleryUpload = async (e) => {
    e.preventDefault();
    if (!adminToken || galleryUploadFiles.length === 0) return;

    const currentToken = adminToken || localStorage.getItem('adminToken');
    setIsGalleryUploading(true);
    setGalleryUploadMessage('');

    try {
      for (const file of galleryUploadFiles) {
        const intentResponse = await fetch(`${API_BASE_URL}/api/admin/gallery/upload-intent`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${currentToken}`
          },
          body: JSON.stringify({
            filename: file.name,
            mimeType: file.type,
            sizeBytes: file.size
          })
        });

        if (!intentResponse.ok) {
          throw new Error('Failed to create upload intent');
        }

        const intentResult = await intentResponse.json();
        const intent = intentResult.data;

        if (!intent || !intent.provider) {
          throw new Error('Upload intent missing provider');
        }

        let confirmPayload = {
          caption: galleryUploadCaption || null,
          provider: intent.provider,
          mime_type: file.type,
          size_bytes: file.size
        };

        if (intent.provider === 'supabase') {
          const uploadResponse = await fetch(intent.uploadUrl, {
            method: 'PUT',
            headers: {
              'Content-Type': file.type
            },
            body: file
          });

          if (!uploadResponse.ok) {
            throw new Error('Supabase upload failed');
          }

          confirmPayload = {
            ...confirmPayload,
            public_url: intent.publicUrl,
            thumbnail_url: intent.publicUrl,
            provider_key: intent.path
          };
        } else if (intent.provider === 'cloudinary') {
          const formData = new FormData();
          formData.append('file', file);

          Object.entries(intent.params || {}).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
              formData.append(key, value);
            }
          });

          const uploadResponse = await fetch(intent.uploadUrl, {
            method: 'POST',
            body: formData
          });

          const uploadResult = await uploadResponse.json();

          if (!uploadResponse.ok) {
            throw new Error(uploadResult?.error?.message || 'Cloudinary upload failed');
          }

          const secureUrl = uploadResult.secure_url;
          const thumbnailUrl = secureUrl
            ? secureUrl.replace('/upload/', '/upload/c_fill,w_400/')
            : null;

          confirmPayload = {
            ...confirmPayload,
            public_url: secureUrl,
            thumbnail_url: thumbnailUrl || secureUrl,
            provider_key: uploadResult.public_id
          };
        } else {
          throw new Error('Unsupported provider');
        }

        const confirmResponse = await fetch(`${API_BASE_URL}/api/admin/gallery/confirm`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${currentToken}`
          },
          body: JSON.stringify(confirmPayload)
        });

        if (!confirmResponse.ok) {
          throw new Error('Failed to save gallery image');
        }
      }

      setGalleryUploadMessage('Gallery upload complete.');
      setGalleryUploadFiles([]);
      setGalleryUploadCaption('');
      fetchAdminGallery();
      fetchGallery();
    } catch (error) {
      console.error('Gallery upload failed:', error);
      setGalleryUploadMessage('Gallery upload failed. Please try again.');
    } finally {
      setIsGalleryUploading(false);
    }
  };

  const deleteGalleryImage = async (imageId) => {
    if (!adminToken || !confirm('Are you sure you want to delete this image?')) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/gallery/${imageId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });

      if (response.ok) {
        fetchAdminGallery();
        fetchGallery();
      } else {
        alert('Failed to delete gallery image');
      }
    } catch (error) {
      console.error('Error deleting gallery image:', error);
      alert('Error deleting gallery image');
    }
  };

  const startEditMedia = (media) => {
    setEditingMedia(media.id);
    setEditMediaData({
      title: media.title,
      description: media.description,
      video_url: media.video_url || '',
      audio_url: media.audio_url || '',
      name: media.name,
      date: media.date,
      scripture: media.scripture || '',
      duration: media.duration || '',
      type: media.video_url ? 'video' : 'audio'
    });
  };

  const cancelEditMedia = () => {
    setEditingMedia(null);
    setEditMediaData({
      title: '',
      description: '',
      video_url: '',
      audio_url: '',
      name: '',
      date: '',
      scripture: '',
      duration: '',
      type: 'video'
    });
  };

  const handleEditMedia = async (e) => {
    e.preventDefault();
    if (!adminToken) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/media/${editingMedia}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(editMediaData)
      });

      if (response.ok) {
        fetchAdminSermons();
        cancelEditMedia();
        alert('Media updated successfully!');
      } else {
        alert('Failed to update media');
      }
    } catch (error) {
      console.error('Error updating media:', error);
      alert('Error updating media');
    }
  };

  // Event management functions
  const fetchAdminEvents = async () => {
    if (!adminToken) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/events`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });

      if (response.ok) {
        const data = await response.json();

        setAdminEvents(data.data || []);

      } else {
        console.error('Failed to fetch admin events, status:', response.status);
      }
    } catch (error) {
      console.error('Failed to fetch events', error);
    }
  };

  const handleAddEvent = async (e) => {
    e.preventDefault();
    if (!adminToken) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/events`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(newEvent)
      });
      
      if (response.ok) {
        setNewEvent({
          title: '',
          description: '',
          date: '',
          time: '',
          category: 'service',
          registration_required: false,
          contact_info: '',
          gallery_folder_url: '',
          image_url: ''
        });
        fetchAdminEvents();
        alert('Event added successfully!');
      } else {
        alert('Failed to add event');
      }
    } catch (error) {
      console.error('Error adding event:', error);
      alert('Error adding event');
    }
  };

  const deleteEvent = async (eventId) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/events/${eventId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      
      if (response.ok) {
        fetchAdminEvents();
        alert('Event deleted successfully!');
      } else {
        alert('Failed to delete event');
      }
    } catch (error) {
      console.error('Error deleting event:', error);
      alert('Error deleting event');
    }
  };

  const startEditEvent = (event) => {
    setEditingEvent(event.id);
    setEditEventData({
      title: event.title,
      description: event.description,
      date: event.date,
      time: event.time,
      category: event.category,
      registration_required: event.registration_required,
      contact_info: event.contact_info || '',
      gallery_folder_url: event.gallery_folder_url || '',
      image_url: event.image_url || ''
    });
  };

  const cancelEditEvent = () => {
    setEditingEvent(null);
    setEditEventData({
      title: '',
      description: '',
      date: '',
      time: '',
      category: 'service',
      registration_required: false,
      contact_info: '',
      gallery_folder_url: '',
      image_url: ''
    });
  };

  const handleEditEvent = async (e) => {
    e.preventDefault();
    if (!adminToken) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/events/${editingEvent}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(editEventData)
      });

      if (response.ok) {
        fetchAdminEvents();
        fetchEvents(); // Also refresh public events
        cancelEditEvent();
        alert('Event updated successfully!');
      } else {
        alert('Failed to update event');
      }
    } catch (error) {
      console.error('Error updating event:', error);
      alert('Error updating event');
    }
  };

  // Announcement management functions
  const fetchAdminAnnouncements = async () => {
    if (!adminToken) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/announcements`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      if (response.ok) {
        const data = await response.json();
        setAdminAnnouncements(data.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch announcements', error);
    }
  };

  const uploadAnnouncementPoster = async (file, token) => {
    const intentResponse = await fetch(`${API_BASE_URL}/api/admin/announcements/upload-intent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        filename: file.name,
        mimeType: file.type,
        sizeBytes: file.size
      })
    });

    if (!intentResponse.ok) {
      throw new Error('Failed to create poster upload intent');
    }

    const intentResult = await intentResponse.json();
    const intent = intentResult.data;

    if (!intent || !intent.provider) {
      throw new Error('Poster upload intent missing provider');
    }

    if (intent.provider === 'supabase') {
      const uploadResponse = await fetch(intent.uploadUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': file.type
        },
        body: file
      });

      if (!uploadResponse.ok) {
        throw new Error('Supabase poster upload failed');
      }

      return {
        poster_url: intent.publicUrl,
        poster_thumbnail_url: intent.publicUrl,
        poster_provider: 'supabase',
        poster_provider_key: intent.path
      };
    }

    if (intent.provider === 'cloudinary') {
      const formData = new FormData();
      formData.append('file', file);

      Object.entries(intent.params || {}).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, value);
        }
      });

      const uploadResponse = await fetch(intent.uploadUrl, {
        method: 'POST',
        body: formData
      });

      const uploadResult = await uploadResponse.json();

      if (!uploadResponse.ok) {
        throw new Error(uploadResult?.error?.message || 'Cloudinary poster upload failed');
      }

      const secureUrl = uploadResult.secure_url;
      const thumbnailUrl = secureUrl
        ? secureUrl.replace('/upload/', '/upload/c_fill,w_400/')
        : null;

      return {
        poster_url: secureUrl,
        poster_thumbnail_url: thumbnailUrl || secureUrl,
        poster_provider: 'cloudinary',
        poster_provider_key: uploadResult.public_id
      };
    }

    throw new Error('Unsupported poster provider');
  };

  const handleAddAnnouncement = async (e) => {
    e.preventDefault();
    if (!adminToken) return;
    try {
      const currentToken = adminToken || localStorage.getItem('adminToken');
      let posterData = null;

      if (announcementPosterFile) {
        posterData = await uploadAnnouncementPoster(announcementPosterFile, currentToken);
      }

      const payload = {
        ...newAnnouncement,
        date: newAnnouncement.date || getTodayDate(),
        event_date: newAnnouncement.event_date || null,
        event_id: newAnnouncement.event_id || null,
        poster_url: posterData?.poster_url || newAnnouncement.poster_url || null,
        poster_thumbnail_url: posterData?.poster_thumbnail_url || newAnnouncement.poster_thumbnail_url || null,
        poster_provider: posterData?.poster_provider || newAnnouncement.poster_provider || null,
        poster_provider_key: posterData?.poster_provider_key || newAnnouncement.poster_provider_key || null
      };

      const response = await fetch(`${API_BASE_URL}/api/admin/announcements`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentToken}`
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        fetchAdminAnnouncements();
        fetchAnnouncements(); // Also refresh public announcements
        setNewAnnouncement({
          title: '',
          content: '',
          date: getTodayDate(),
          event_date: '',
          event_id: '',
          poster_url: '',
          poster_thumbnail_url: '',
          poster_provider: '',
          poster_provider_key: '',
          icon: 'Megaphone'
        });
        setAnnouncementPosterFile(null);
        alert('Announcement added successfully!');
      } else {
        alert('Failed to add announcement');
      }
    } catch (error) {
      console.error('Error adding announcement:', error);
      alert('Error adding announcement');
    }
  };

  const deleteAnnouncement = async (announcementId) => {
    if (!adminToken || !confirm('Are you sure you want to delete this announcement?')) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/announcements/${announcementId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });

      if (response.ok) {
        fetchAdminAnnouncements();
        fetchAnnouncements(); // Also refresh public announcements
        alert('Announcement deleted successfully!');
      } else {
        alert('Failed to delete announcement');
      }
    } catch (error) {
      console.error('Error deleting announcement:', error);
      alert('Error deleting announcement');
    }
  };

  const startEditAnnouncement = (announcement) => {
    setEditingAnnouncement(announcement.id);
    setEditAnnouncementData({
      title: announcement.title,
      content: announcement.content,
      date: announcement.date,
      event_date: announcement.event_date || '',
      event_id: announcement.event_id || '',
      poster_url: announcement.poster_url || '',
      poster_thumbnail_url: announcement.poster_thumbnail_url || '',
      poster_provider: announcement.poster_provider || '',
      poster_provider_key: announcement.poster_provider_key || '',
      icon: announcement.icon
    });
    setEditAnnouncementPosterFile(null);
  };

  const cancelEditAnnouncement = () => {
    setEditingAnnouncement(null);
    setEditAnnouncementData({
      title: '',
      content: '',
      date: '',
      event_date: '',
      event_id: '',
      poster_url: '',
      poster_thumbnail_url: '',
      poster_provider: '',
      poster_provider_key: '',
      icon: 'Megaphone'
    });
    setEditAnnouncementPosterFile(null);
  };

  const handleEditAnnouncement = async (e) => {
    e.preventDefault();
    if (!adminToken) return;
    try {
      const currentToken = adminToken || localStorage.getItem('adminToken');
      let posterData = null;

      if (editAnnouncementPosterFile) {
        posterData = await uploadAnnouncementPoster(editAnnouncementPosterFile, currentToken);
      }

      const payload = {
        ...editAnnouncementData,
        event_date: editAnnouncementData.event_date || null,
        event_id: editAnnouncementData.event_id || null,
        poster_url: posterData?.poster_url || editAnnouncementData.poster_url || null,
        poster_thumbnail_url: posterData?.poster_thumbnail_url || editAnnouncementData.poster_thumbnail_url || null,
        poster_provider: posterData?.poster_provider || editAnnouncementData.poster_provider || null,
        poster_provider_key: posterData?.poster_provider_key || editAnnouncementData.poster_provider_key || null
      };

      const response = await fetch(`${API_BASE_URL}/api/admin/announcements/${editingAnnouncement}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentToken}`
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        fetchAdminAnnouncements();
        fetchAnnouncements(); // Also refresh public announcements
        cancelEditAnnouncement();
        alert('Announcement updated successfully!');
      } else {
        alert('Failed to update announcement');
      }
    } catch (error) {
      console.error('Error updating announcement:', error);
      alert('Error updating announcement');
    }
  };

  // Bible Study Admin Functions
  const fetchAdminBibleStudies = async () => {
    if (!adminToken) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/bible-studies`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      if (response.ok) {
        const data = await response.json();
        setAdminBibleStudies(data.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch bible studies', error);
    }
  };

  const handleAddBibleStudy = async (e) => {
    e.preventDefault();
    if (!adminToken) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/bible-studies`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(newBibleStudy)
      });

      if (response.ok) {
        fetchAdminBibleStudies();
        fetchBibleStudy(); // Also refresh public data
        setNewBibleStudy({
          date: '',
          topic: '',
          topic_alternate: '',
          leader: '',
          meet_link: '',
          meet_code: '',
          time_description: 'Gulf time : 8.00 pm | IST : 9.30 pm | London: 4.00 pm | New york: 11.00 am'
        });
        alert('Bible Study added successfully!');
      } else {
        alert('Failed to add bible study');
      }
    } catch (error) {
      console.error('Error adding bible study:', error);
      alert('Error adding bible study');
    }
  };

  const deleteBibleStudy = async (id) => {
    if (!adminToken || !confirm('Are you sure you want to delete this bible study?')) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/bible-studies/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });

      if (response.ok) {
        fetchAdminBibleStudies();
        fetchBibleStudy(); // Also refresh public data
        alert('Bible Study deleted successfully!');
      } else {
        alert('Failed to delete bible study');
      }
    } catch (error) {
      console.error('Error deleting bible study:', error);
      alert('Error deleting bible study');
    }
  };

  const startEditBibleStudy = (study) => {
    setEditingBibleStudy(study.id);
    setEditBibleStudyData({
      date: study.date,
      topic: study.topic,
      topic_alternate: study.topic_alternate || '',
      leader: study.leader,
      meet_link: study.meet_link || '',
      meet_code: study.meet_code || '',
      time_description: study.time_description || ''
    });
  };

  const cancelEditBibleStudy = () => {
    setEditingBibleStudy(null);
    setEditBibleStudyData({
      date: '',
      topic: '',
      topic_alternate: '',
      leader: '',
      meet_link: '',
      meet_code: '',
      time_description: ''
    });
  };

  const handleEditBibleStudy = async (e) => {
    e.preventDefault();
    if (!adminToken) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/bible-studies/${editingBibleStudy}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(editBibleStudyData)
      });

      if (response.ok) {
        fetchAdminBibleStudies();
        fetchBibleStudy(); // Also refresh public data
        cancelEditBibleStudy();
        alert('Bible Study updated successfully!');
      } else {
        alert('Failed to update bible study');
      }
    } catch (error) {
      console.error('Error updating bible study:', error);
      alert('Error updating bible study');
    }
  };

  const navigation = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'knowgod', label: 'Know God', icon: Cross },
    { id: 'media', label: 'Media', icon: Video },
    { id: 'events', label: 'Events', icon: Calendar },
    { id: 'gallery', label: 'Gallery', icon: ImageIcon },
    { id: 'give', label: 'Give', icon: Heart },
    { id: 'contact', label: 'Contact', icon: Phone },
    { id: 'about', label: 'About', icon: Info }
  ];

  // Admin login page
  const renderAdminLogin = () => (
    <BackgroundBeamsWithCollision className="min-h-screen h-auto flex-col justify-center py-16">
      <div className="max-w-md w-full bg-white/80 backdrop-blur-sm rounded-lg shadow-lg p-8 relative z-10">
        <div className="text-center mb-8">
          <Shield className="h-12 w-12 mx-auto text-blue-600 mb-4" />
          <h2 className="text-3xl font-bold text-gray-800">Admin Access</h2>
          <p className="text-gray-600 mt-2">Living Hope AG Administration</p>
        </div>
        
        <form onSubmit={handleAdminLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
            <input
              type="text"
              value={adminCredentials.username}
              onChange={(e) => setAdminCredentials({...adminCredentials, username: e.target.value})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter admin username"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <input
              type="password"
              value={adminCredentials.password}
              onChange={(e) => setAdminCredentials({...adminCredentials, password: e.target.value})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter admin password"
              required
            />
          </div>
          
          {authError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-sm text-red-600 text-center">{authError}</p>
            </div>
          )}
          
          <button
            type="submit"
            disabled={adminLoginLoading}
            className={`w-full font-bold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center ${
              adminLoginLoading 
                ? 'bg-blue-400 cursor-not-allowed' 
                : 'bg-blue-600 hover:bg-blue-700'
            } text-white`}
          >
            {adminLoginLoading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Logging in...
              </>
            ) : (
              'Login to Admin Panel'
            )}
          </button>
        </form>
      </div>
    </BackgroundBeamsWithCollision>
  );

  // Admin dashboard
  const renderAdminDashboard = () => (
    <BackgroundBeamsWithCollision className="min-h-screen h-auto flex-col justify-start py-8 overflow-y-auto">
      <div className="max-w-7xl mx-auto px-4 space-y-8 w-full relative z-10">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-4xl font-bold text-gray-800">Admin Dashboard</h2>
            <p className="text-gray-600 mt-2">Living Hope AG Administration Panel</p>
          </div>
          <button
            onClick={handleAdminLogout}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors duration-200"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
        
        {/* Contact Messages Section */}
        <div className="bg-white/80 backdrop-blur-sm rounded-lg shadow-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-bold text-gray-800">Contact Messages</h3>
            <div className="flex gap-2">
              <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium">
                {contactMessages.filter(msg => !msg.isRead).length} unread
              </span>
              <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                {contactMessages.length} total
              </span>
            </div>
          </div>
          
          {contactMessages.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Mail className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No contact messages yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {contactMessages.map((message) => (
                <div key={message.id} className={`border-2 rounded-xl p-6 hover:shadow-lg transition-all duration-300 ${
                  message.isread ? 'border-gray-200 bg-white/50' : 'border-blue-400 bg-gradient-to-br from-blue-50/50 to-white/50 shadow-lg'
                }`}>
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-bold text-xl text-gray-800">{message.fullname}</h4>
                        {!message.isread && (
                          <span className="inline-flex items-center px-3 py-1 text-sm font-semibold bg-blue-600 text-white rounded-full shadow-sm animate-pulse">
                            <div className="w-2 h-2 bg-white rounded-full mr-2"></div>
                            New Message
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mb-1 flex items-center gap-2">
                        <Mail className="h-4 w-4 text-gray-400" />
                        {message.email}
                      </p>
                      <p className="text-sm text-gray-600 flex items-center gap-2">
                        <MessageCircle className="h-4 w-4 text-gray-400" />
                        {message.phone ? `${message.countrycode || ''} ${message.phone}` : 'No phone provided'}
                      </p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                        {new Date(message.created_at).toLocaleDateString()}
                      </span>
                      <button
                        onClick={() => deleteContactMessage(message.id)}
                        className="text-red-600 hover:text-white hover:bg-red-600 p-2 rounded-lg transition-all duration-200"
                        title="Delete message"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="mb-4">
                    <p className="font-semibold text-blue-700 mb-3 text-lg flex items-center gap-2">
                      {(() => {
                        const subjectOption = SUBJECT_OPTIONS.find(opt => opt.value === message.subject);
                        const IconComponent = subjectOption?.icon || MessageCircle;
                        return <IconComponent className="h-5 w-5 text-blue-500" />;
                      })()}
                      Subject: {message.subject ? SUBJECT_OPTIONS.find(opt => opt.value === message.subject)?.label || message.subject : 'No subject'}
                    </p>
                    <div className="bg-gradient-to-r from-gray-50 to-blue-50 p-5 rounded-xl border-l-4 border-blue-600 shadow-inner">
                      <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">{message.message}</p>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t-2 border-gray-100">
                    <div className="flex space-x-4">
                      <a 
                        href={`mailto:${message.email}`}
                        className="text-blue-600 hover:text-white hover:bg-blue-600 text-sm flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 border-2 border-blue-600 font-medium"
                      >
                        <Mail className="h-4 w-4" />
                        Reply via Email
                      </a>
                      {message.phone && message.countrycode && (
                        <a 
                          href={generateWhatsAppLink(message)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-green-600 hover:text-white hover:bg-green-600 text-sm flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 border-2 border-green-600 font-medium"
                        >
                          <MessageCircle className="h-4 w-4" />
                          Reply on WhatsApp
                        </a>
                      )}
                    </div>
                    
                    {!message.isread && (
                      <button
                        onClick={() => markMessageAsRead(message.id)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105"
                      >
                        <Eye className="h-4 w-4" />
                        Mark as Read
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Announcements Management Section */}
        <div className="bg-white/80 backdrop-blur-sm rounded-lg shadow-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-bold text-gray-800">Manage Announcements</h3>
            <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
              {adminAnnouncements.length} announcements
            </span>
          </div>
          
          {/* Add New Announcement Form */}
          <form onSubmit={handleAddAnnouncement} className="mb-8 p-6 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
            <h4 className="text-lg font-semibold mb-4 text-gray-700">Add New Announcement</h4>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Announcement Title</label>
                <input
                  type="text"
                  placeholder="Announcement Title"
                  value={newAnnouncement.title}
                  onChange={(e) => setNewAnnouncement({...newAnnouncement, title: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Announcement Date</label>
                <input
                  type="date"
                  value={newAnnouncement.date}
                  onChange={(e) => setNewAnnouncement({...newAnnouncement, date: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Event Date (optional)</label>
                <input
                  type="date"
                  value={newAnnouncement.event_date}
                  onChange={(e) => setNewAnnouncement({...newAnnouncement, event_date: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="relative">
                <label className="block text-xs font-semibold text-gray-600 mb-1">Announcement Icon</label>
                <button
                  type="button"
                  onClick={() => setIsAnnouncementIconDropdownOpen(!isAnnouncementIconDropdownOpen)}
                  className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 bg-white text-left flex items-center justify-between transition-colors duration-200 hover:border-gray-400"
                >
                  <span className="flex items-center">
                    {(() => {
                      const IconComponent = getIconComponent(newAnnouncement.icon).component;
                      const iconColor = getIconComponent(newAnnouncement.icon).color;
                      return (
                        <>
                          <IconComponent className={`h-5 w-5 mr-2 ${iconColor}`} />
                          <span className="text-gray-700">{newAnnouncement.icon}</span>
                        </>
                      );
                    })()}
                  </span>
                  <ChevronDown className="h-4 w-4 text-gray-500" />
                </button>
                
                {isAnnouncementIconDropdownOpen && (
                  <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-xl shadow-lg max-h-48 overflow-y-auto">
                    {ANNOUNCEMENT_ICONS.map((icon, index) => {
                      const IconComponent = icon.component;
                      return (
                        <button
                          key={index}
                          type="button"
                          onClick={() => handleAnnouncementIconSelect(icon.name)}
                          className={`w-full text-left px-3 py-2 hover:bg-gray-50 border-b border-gray-100 last:border-b-0 transition-colors duration-150 flex items-center ${
                            newAnnouncement.icon === icon.name ? 'bg-blue-50 text-blue-600' : 'text-gray-700'
                          }`}
                        >
                          <IconComponent className={`h-4 w-4 mr-3 ${icon.color}`} />
                          <span>{icon.name}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
                
                {/* Click outside to close */}
                {isAnnouncementIconDropdownOpen && (
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setIsAnnouncementIconDropdownOpen(false)}
                  ></div>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Link to Event (optional)</label>
                <select
                  value={newAnnouncement.event_id}
                  onChange={(e) => setNewAnnouncement({...newAnnouncement, event_id: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">No linked event</option>
                  {adminEvents.map((event) => (
                    <option key={event.id} value={event.id}>
                      {event.title} • {new Date(event.date).toLocaleDateString()}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Poster Image (optional)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setAnnouncementPosterFile(e.target.files?.[0] || null)}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
                {announcementPosterFile && (
                  <p className="text-xs text-gray-500 mt-1">Selected: {announcementPosterFile.name}</p>
                )}
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-xs font-semibold text-gray-600 mb-1">Announcement Content</label>
              <textarea
                placeholder="Announcement Content"
                value={newAnnouncement.content}
                onChange={(e) => setNewAnnouncement({...newAnnouncement, content: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                rows="3"
                required
              ></textarea>
            </div>
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg flex items-center gap-2 transition-colors duration-200"
            >
              <Plus className="h-4 w-4" />
              Add Announcement
            </button>
          </form>
          
          {/* Existing Announcements List */}
          {adminAnnouncements.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No announcements added yet.</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {adminAnnouncements.map((announcement) => {
                const iconConfig = getIconComponent(announcement.icon);
                const IconComponent = iconConfig.component;
                const iconColor = iconConfig.color;
                
                return (
                  <div key={announcement.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50/50 transition-colors duration-200">
                    {editingAnnouncement === announcement.id ? (
                      // Edit Mode
                      <form onSubmit={handleEditAnnouncement} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1">Announcement Title</label>
                            <input
                              type="text"
                              value={editAnnouncementData.title}
                              onChange={(e) => setEditAnnouncementData({...editAnnouncementData, title: e.target.value})}
                              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1">Announcement Date</label>
                            <input
                              type="date"
                              value={editAnnouncementData.date}
                              onChange={(e) => setEditAnnouncementData({...editAnnouncementData, date: e.target.value})}
                              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1">Event Date (optional)</label>
                            <input
                              type="date"
                              value={editAnnouncementData.event_date}
                              onChange={(e) => setEditAnnouncementData({...editAnnouncementData, event_date: e.target.value})}
                              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                          <div className="relative">
                            <label className="block text-xs font-semibold text-gray-600 mb-1">Announcement Icon</label>
                            <button
                              type="button"
                              onClick={() => setIsEditAnnouncementIconDropdownOpen(!isEditAnnouncementIconDropdownOpen)}
                              className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 bg-white text-left flex items-center justify-between transition-colors duration-200 hover:border-gray-400"
                            >
                              <span className="flex items-center">
                                {(() => {
                                  const IconComponent = getIconComponent(editAnnouncementData.icon).component;
                                  const iconColor = getIconComponent(editAnnouncementData.icon).color;
                                  return (
                                    <>
                                      <IconComponent className={`h-5 w-5 mr-2 ${iconColor}`} />
                                      <span className="text-gray-700">{editAnnouncementData.icon}</span>
                                    </>
                                  );
                                })()}
                              </span>
                              <ChevronDown className="h-4 w-4 text-gray-500" />
                            </button>
                            
                            {isEditAnnouncementIconDropdownOpen && (
                              <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-xl shadow-lg max-h-48 overflow-y-auto">
                                {ANNOUNCEMENT_ICONS.map((icon, index) => {
                                  const IconComponent = icon.component;
                                  return (
                                    <button
                                      key={index}
                                      type="button"
                                      onClick={() => {
                                        setEditAnnouncementData({...editAnnouncementData, icon: icon.name});
                                        setIsEditAnnouncementIconDropdownOpen(false);
                                      }}
                                      className={`w-full text-left px-3 py-2 hover:bg-gray-50 border-b border-gray-100 last:border-b-0 transition-colors duration-150 flex items-center ${
                                        editAnnouncementData.icon === icon.name ? 'bg-blue-50 text-blue-600' : 'text-gray-700'
                                      }`}
                                    >
                                      <IconComponent className={`h-4 w-4 mr-3 ${icon.color}`} />
                                      <span>{icon.name}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                            
                            {/* Click outside to close */}
                            {isEditAnnouncementIconDropdownOpen && (
                              <div 
                                className="fixed inset-0 z-40" 
                                onClick={() => setIsEditAnnouncementIconDropdownOpen(false)}
                              ></div>
                            )}
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1">Link to Event (optional)</label>
                            <select
                              value={editAnnouncementData.event_id}
                              onChange={(e) => setEditAnnouncementData({...editAnnouncementData, event_id: e.target.value})}
                              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                            >
                              <option value="">No linked event</option>
                              {adminEvents.map((event) => (
                                <option key={event.id} value={event.id}>
                                  {event.title} • {new Date(event.date).toLocaleDateString()}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1">Poster Image (optional)</label>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => setEditAnnouncementPosterFile(e.target.files?.[0] || null)}
                              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                            />
                            {editAnnouncementPosterFile && (
                              <p className="text-xs text-gray-500 mt-1">Selected: {editAnnouncementPosterFile.name}</p>
                            )}
                          </div>
                        </div>
                        {editAnnouncementData.poster_url && (
                          <div className="flex items-center gap-3">
                            <img
                              src={editAnnouncementData.poster_thumbnail_url || editAnnouncementData.poster_url}
                              alt="Announcement poster"
                              className="h-16 w-16 rounded-lg object-cover border"
                            />
                            <button
                              type="button"
                              onClick={() => openPosterOverlay(editAnnouncementData.poster_url, editAnnouncementData.title, editAnnouncementData.poster_thumbnail_url)}
                              className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
                            >
                              View current poster
                              <ImageIcon className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">Announcement Content</label>
                          <textarea
                            value={editAnnouncementData.content}
                            onChange={(e) => setEditAnnouncementData({...editAnnouncementData, content: e.target.value})}
                            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                            rows="3"
                            required
                          />
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="submit"
                            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
                          >
                            Save Changes
                          </button>
                          <button
                            type="button"
                            onClick={cancelEditAnnouncement}
                            className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      // View Mode
                      <div className="flex justify-between items-start">
                        <div className="flex gap-4 flex-1">
                          <div className={`${iconColor} mt-1`}>
                            <IconComponent className="h-6 w-6" />
                          </div>
                          <div className="flex-1">
                            {(() => {
                              const linkedEvent = adminEvents.find(event => event.id === announcement.event_id);
                              return (
                                <>
                            <h4 className="font-bold text-lg text-gray-800">{announcement.title}</h4>
                            <p className="text-gray-600 mb-2">Announcement Date: {new Date(announcement.date).toLocaleDateString()}</p>
                            {announcement.event_date && (
                              <p className="text-gray-600 mb-2">Event Date: {new Date(announcement.event_date).toLocaleDateString()}</p>
                            )}
                            {linkedEvent && (
                              <p className="text-gray-600 mb-2">Linked Event: {linkedEvent.title}</p>
                            )}
                            <p className="text-gray-700 mb-3">{announcement.content}</p>
                            {announcement.poster_url && (
                              <button
                                type="button"
                                onClick={() => openPosterOverlay(announcement.poster_url, announcement.title, announcement.poster_thumbnail_url)}
                                className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 mb-2"
                              >
                                View Poster
                                <ImageIcon className="h-4 w-4" />
                              </button>
                            )}
                            <p className="text-xs text-gray-400">Created: {new Date(announcement.created_at).toLocaleDateString()}</p>
                                </>
                              );
                            })()}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => startEditAnnouncement(announcement)}
                            className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-lg transition-colors duration-200"
                            title="Edit Announcement"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => deleteAnnouncement(announcement.id)}
                            className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg transition-colors duration-200"
                            title="Delete Announcement"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
        
        {/* Media Management Section */}
        <div className="bg-white/80 backdrop-blur-sm rounded-lg shadow-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-bold text-gray-800">Manage Media</h3>
            <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
              {adminSermons.length} videos
            </span>
          </div>
          
          {/* Add New Sermon Form */}
          <div className="bg-gray-50 rounded-lg p-6 mb-6">
            <h4 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Add New Media
            </h4>
            <form onSubmit={handleAddSermon} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Media Title"
                  value={newSermon.title}
                  onChange={(e) => setNewSermon({...newSermon, title: e.target.value})}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
                <input
                  type="text"
                  placeholder="Creator/Speaker Name"
                  value={newSermon.name}
                  onChange={(e) => setNewSermon({...newSermon, name: e.target.value})}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
                <input
                  type="date"
                  value={newSermon.date}
                  onChange={(e) => setNewSermon({...newSermon, date: e.target.value})}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsMediaTypeDropdownOpen(!isMediaTypeDropdownOpen)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white text-left flex items-center justify-between transition-colors duration-200 hover:border-gray-400"
                  >
                    <span className="flex items-center">
                      {(() => {
                        const selectedType = MEDIA_TYPE_OPTIONS.find(opt => opt.value === newSermon.type);
                        const IconComponent = selectedType?.icon || Video;
                        return (
                          <>
                            <IconComponent className="h-4 w-4 mr-2 text-blue-600" />
                            <span className="text-gray-700">{selectedType?.label || 'Video Content'}</span>
                          </>
                        );
                      })()}
                    </span>
                    <ChevronDown className="h-4 w-4 text-gray-500" />
                  </button>
                  
                  {isMediaTypeDropdownOpen && (
                    <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-xl shadow-lg overflow-hidden">
                      {MEDIA_TYPE_OPTIONS.map((option, index) => {
                        const IconComponent = option.icon;
                        return (
                          <button
                            key={index}
                            type="button"
                            onClick={() => handleMediaTypeSelect(option.value)}
                            className={`w-full text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-100 last:border-b-0 transition-colors duration-150 flex items-center ${
                              newSermon.type === option.value ? 'bg-blue-50 text-blue-600' : 'text-gray-700'
                            }`}
                          >
                            <IconComponent className="h-4 w-4 mr-3 text-blue-600" />
                            <span>{option.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                  
                  {/* Click outside to close */}
                  {isMediaTypeDropdownOpen && (
                    <div 
                      className="fixed inset-0 z-40" 
                      onClick={() => setIsMediaTypeDropdownOpen(false)}
                    ></div>
                  )}
                </div>
                <div className="relative">
                  <input
                    type="url"
                    placeholder={newSermon.type === 'video' ? "Video URL (YouTube, Vimeo, etc.)" : "Audio URL (SoundCloud, podcast link, etc.)"}
                    value={newSermon.type === 'video' ? newSermon.video_url : newSermon.audio_url}
                    onChange={(e) => {
                      if (newSermon.type === 'video') {
                        setNewSermon({...newSermon, video_url: e.target.value, audio_url: ''});
                      } else {
                        setNewSermon({...newSermon, audio_url: e.target.value, video_url: ''});
                      }
                    }}
                    onBlur={(e) => {
                      // Auto-extract only works for video URLs (YouTube, Vimeo)
                      const url = e.target.value;
                      if (newSermon.type === 'video' && url && (url.includes('youtube.com') || url.includes('youtu.be') || url.includes('vimeo.com'))) {
                        setTimeout(() => autoExtractFromURL(url), 100);
                      }
                    }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                  {isAutoExtracting && (
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                      <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  )}
                </div>
              </div>
              <textarea
                placeholder="Media Description"
                value={newSermon.description}
                onChange={(e) => setNewSermon({...newSermon, description: e.target.value})}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
              <input
                type="text"
                placeholder="Scripture Reference (e.g., John 3:16)"
                value={newSermon.scripture}
                onChange={(e) => setNewSermon({...newSermon, scripture: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="Duration (auto-filled from video, e.g., 45:30)"
                value={newSermon.duration}
                onChange={(e) => setNewSermon({...newSermon, duration: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-gray-50"
                title="This will be automatically filled when you paste a video URL"
              />
              <button
                type="submit"
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg flex items-center gap-2 transition-colors duration-200"
              >
                <Plus className="h-4 w-4" />
                Add Media
              </button>
            </form>
          </div>
          
          {/* Existing Sermons List */}
          {adminSermons.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Video className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No media added yet.</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {adminSermons.map((sermon) => (
                <div key={sermon.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors duration-200">
                  {editingMedia === sermon.id ? (
                    // Edit Mode
                    <form onSubmit={handleEditMedia} className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                          type="text"
                          placeholder="Media Title"
                          value={editMediaData.title}
                          onChange={(e) => setEditMediaData({...editMediaData, title: e.target.value})}
                          className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                          required
                        />
                        <input
                          type="text"
                          placeholder="Speaker/Pastor Name"
                          value={editMediaData.name}
                          onChange={(e) => setEditMediaData({...editMediaData, name: e.target.value})}
                          className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                          required
                        />
                        <input
                          type="date"
                          value={editMediaData.date}
                          onChange={(e) => setEditMediaData({...editMediaData, date: e.target.value})}
                          className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                          required
                        />
                        <div className="relative">
                          <button
                            type="button"
                            onClick={() => setIsEditMediaTypeDropdownOpen(!isEditMediaTypeDropdownOpen)}
                            className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 bg-white text-left flex items-center justify-between transition-colors duration-200 hover:border-gray-400"
                          >
                            <span className="flex items-center">
                              {(() => {
                                const selectedType = MEDIA_TYPE_OPTIONS.find(opt => opt.value === editMediaData.type);
                                const IconComponent = selectedType?.icon || Video;
                                return (
                                  <>
                                    <IconComponent className="h-4 w-4 mr-2 text-blue-600" />
                                    <span className="text-gray-700">{selectedType?.label || 'Video Content'}</span>
                                  </>
                                );
                              })()}
                            </span>
                            <ChevronDown className="h-4 w-4 text-gray-500" />
                          </button>
                          
                          {isEditMediaTypeDropdownOpen && (
                            <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-xl shadow-lg overflow-hidden">
                              {MEDIA_TYPE_OPTIONS.map((option, index) => {
                                const IconComponent = option.icon;
                                return (
                                  <button
                                    key={index}
                                    type="button"
                                    onClick={() => {
                                      setEditMediaData({...editMediaData, type: option.value});
                                      setIsEditMediaTypeDropdownOpen(false);
                                    }}
                                    className={`w-full text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-100 last:border-b-0 transition-colors duration-150 flex items-center ${
                                      editMediaData.type === option.value ? 'bg-blue-50 text-blue-600' : 'text-gray-700'
                                    }`}
                                  >
                                    <IconComponent className="h-4 w-4 mr-3 text-blue-600" />
                                    <span>{option.label}</span>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                          
                          {/* Click outside to close */}
                          {isEditMediaTypeDropdownOpen && (
                            <div 
                              className="fixed inset-0 z-40" 
                              onClick={() => setIsEditMediaTypeDropdownOpen(false)}
                            ></div>
                          )}
                        </div>
                      </div>
                      <textarea
                        placeholder="Media Description"
                        value={editMediaData.description}
                        onChange={(e) => setEditMediaData({...editMediaData, description: e.target.value})}
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                        rows="3"
                        required
                      />
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                          type="url"
                          placeholder="Video URL"
                          value={editMediaData.video_url}
                          onChange={(e) => setEditMediaData({...editMediaData, video_url: e.target.value})}
                          className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                        <input
                          type="url"
                          placeholder="Audio URL"
                          value={editMediaData.audio_url}
                          onChange={(e) => setEditMediaData({...editMediaData, audio_url: e.target.value})}
                          className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                          type="text"
                          placeholder="Scripture Reference"
                          value={editMediaData.scripture}
                          onChange={(e) => setEditMediaData({...editMediaData, scripture: e.target.value})}
                          className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                        <input
                          type="text"
                          placeholder="Duration"
                          value={editMediaData.duration}
                          onChange={(e) => setEditMediaData({...editMediaData, duration: e.target.value})}
                          className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
                        >
                          Save Changes
                        </button>
                        <button
                          type="button"
                          onClick={cancelEditMedia}
                          className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    // View Mode
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h4 className="font-bold text-lg text-gray-800">{sermon.title}</h4>
                        <p className="text-gray-600 mb-2">by {sermon.name} • {new Date(sermon.date).toLocaleDateString()}</p>
                        <p className="text-gray-700 mb-3">{sermon.description}</p>
                        {sermon.video_url && (
                          <a 
                            href={sermon.video_url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-1"
                          >
                            <Video className="h-3 w-3" />
                            Watch Video
                          </a>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => startEditMedia(sermon)}
                          className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-lg transition-colors duration-200"
                          title="Edit Media"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => deleteSermon(sermon.id)}
                          className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg transition-colors duration-200"
                          title="Delete Media"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Gallery Management Section */}
        <div className="bg-white/80 backdrop-blur-sm rounded-lg shadow-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-bold text-gray-800">Manage Gallery</h3>
            <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
              {adminGalleryItems.length} images
            </span>
          </div>

          <div className="bg-gray-50 rounded-lg p-6 mb-6">
            <h4 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Upload Gallery Images
            </h4>
            <form onSubmit={handleGalleryUpload} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleGalleryFileChange}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="text"
                  placeholder="Caption (optional, applies to all uploads)"
                  value={galleryUploadCaption}
                  onChange={(e) => setGalleryUploadCaption(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {galleryUploadMessage && (
                <p className="text-sm text-gray-600">{galleryUploadMessage}</p>
              )}

              <button
                type="submit"
                disabled={isGalleryUploading || galleryUploadFiles.length === 0}
                className={`px-6 py-2 rounded-lg flex items-center gap-2 transition-colors duration-200 text-white ${
                  isGalleryUploading || galleryUploadFiles.length === 0
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                <Plus className="h-4 w-4" />
                {isGalleryUploading ? 'Uploading...' : 'Upload Images'}
              </button>
            </form>
          </div>

          {adminGalleryItems.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <ImageIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No gallery images added yet.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {adminGalleryItems.map((image) => (
                <div key={image.id} className="border border-gray-200 rounded-lg overflow-hidden bg-white">
                  <div className="aspect-square overflow-hidden bg-gray-100">
                    <img
                      src={image.thumbnail_url || image.public_url}
                      alt={image.caption || 'Gallery image'}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-3">
                    {editingCaptionId === image.id ? (
                      <form
                        onSubmit={(e) => handleSaveCaption(e, image.id)}
                        className="flex flex-col gap-2"
                      >
                        <input
                          type="text"
                          value={editingCaptionValue}
                          onChange={(e) => setEditingCaptionValue(e.target.value)}
                          className="px-2 py-1 border border-gray-300 rounded"
                          autoFocus
                        />
                        <div className="flex gap-2">
                          <button
                            type="submit"
                            className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 text-xs"
                            disabled={isSavingCaption}
                          >
                            {isSavingCaption ? 'Saving...' : 'Save'}
                          </button>
                          <button
                            type="button"
                            className="bg-gray-300 text-gray-800 px-3 py-1 rounded hover:bg-gray-400 text-xs"
                            onClick={cancelEditCaption}
                            disabled={isSavingCaption}
                          >
                            Cancel
                          </button>
                        </div>
                        {captionError && <span className="text-xs text-red-600">{captionError}</span>}
                      </form>
                    ) : (
                      <>
                        <p className="text-sm text-gray-700 break-words">
                          {image.caption || 'No caption'}
                        </p>
                        <div className="flex items-center justify-between mt-3">
                          <span className="text-xs text-gray-500">
                            {image.created_at ? new Date(image.created_at).toLocaleDateString() : ''}
                          </span>
                          <div className="flex gap-2">
                            <button
                              onClick={() => startEditCaption(image.id, image.caption || '')}
                              className="text-blue-600 hover:text-white hover:bg-blue-600 p-2 rounded-lg transition-all duration-200"
                              title="Edit caption"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536M9 13h3l8-8a2.828 2.828 0 00-4-4l-8 8v3zm0 0v3h3" /></svg>
                            </button>
                            <button
                              onClick={() => deleteGalleryImage(image.id)}
                              className="text-red-600 hover:text-white hover:bg-red-600 p-2 rounded-lg transition-all duration-200"
                              title="Delete image"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Events Management Section */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-bold text-gray-800">Manage Events</h3>
            <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-medium">
              {adminEvents.length} events
            </span>
          </div>
          
          {/* Add New Event Form */}
          <div className="bg-gray-50 rounded-lg p-6 mb-6">
            <h4 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Add New Event
            </h4>
            <form onSubmit={handleAddEvent} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Event Title"
                  value={newEvent.title}
                  onChange={(e) => setNewEvent({...newEvent, title: e.target.value})}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  required
                />
                <input
                  type="date"
                  value={newEvent.date}
                  onChange={(e) => setNewEvent({...newEvent, date: e.target.value})}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  required
                />
                <input
                  type="time"
                  value={newEvent.time}
                  onChange={(e) => setNewEvent({...newEvent, time: e.target.value})}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  required
                />
                <div className="relative">
                  <button
                    onClick={() => setIsEventCategoryDropdownOpen(!isEventCategoryDropdownOpen)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 transition-colors duration-200 hover:border-gray-400 bg-white text-left flex items-center justify-between"
                  >
                    <div className="flex items-center">
                      {newEvent.category && EVENT_CATEGORY_OPTIONS.find(option => option.value === newEvent.category) ? (
                        <>
                          {EVENT_CATEGORY_OPTIONS.find(option => option.value === newEvent.category).icon}
                          <span className="ml-2">{EVENT_CATEGORY_OPTIONS.find(option => option.value === newEvent.category).label}</span>
                        </>
                      ) : (
                        <span className="text-gray-500">Select category...</span>
                      )}
                    </div>
                    <ChevronDown className="h-5 w-5 text-gray-400" />
                  </button>
                  
                  {isEventCategoryDropdownOpen && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-xl shadow-lg max-h-60 overflow-auto">
                      {EVENT_CATEGORY_OPTIONS.map((option) => (
                        <button
                          key={option.value}
                          onClick={() => handleEventCategorySelect(option.value)}
                          className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center"
                        >
                          <span className="mr-2">{option.icon}</span>
                          <span>{option.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <textarea
                placeholder="Event Description"
                value={newEvent.description}
                onChange={(e) => setNewEvent({...newEvent, description: e.target.value})}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                required
              />
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={newEvent.registration_required}
                    onChange={(e) => setNewEvent({...newEvent, registration_required: e.target.checked})}
                    className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                  />
                  <span className="text-sm text-gray-700">Registration Required</span>
                </label>
              </div>
              {newEvent.registration_required && (
                <input
                  type="text"
                  placeholder="Contact Info for Registration"
                  value={newEvent.contact_info}
                  onChange={(e) => setNewEvent({...newEvent, contact_info: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              )}
              
              {/* Event Gallery Folder */}
              <div className="border-t pt-4 mt-4">
                <h5 className="font-semibold mb-2 flex items-center gap-2">
                  <ImageIcon className="h-5 w-5 text-purple-600" />
                  Event Gallery (Google Drive Folder)
                </h5>
                <p className="text-xs text-gray-500 mb-3">
                  📁 Paste the share link of a Google Drive folder containing event photos and videos
                </p>
                <input
                  type="url"
                  placeholder="https://drive.google.com/drive/folders/..."
                  value={newEvent.gallery_folder_url}
                  onChange={(e) => setNewEvent({...newEvent, gallery_folder_url: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
                {newEvent.gallery_folder_url && extractDriveFolderId(newEvent.gallery_folder_url) && (
                  <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Valid folder link detected
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Event Image URL (Google Drive)
                </label>
                <input
                  type="url"
                  placeholder="https://drive.google.com/uc?id=..."
                  value={newEvent.image_url}
                  onChange={(e) => setNewEvent({...newEvent, image_url: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Enter any Google Drive file URL. It will be automatically converted for display.
                </p>
              </div>

              <button
                type="submit"
                className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg flex items-center gap-2 transition-colors duration-200"
              >
                <Plus className="h-4 w-4" />
                Add Event
              </button>
            </form>
          </div>
          
          {/* Existing Events List */}
          {adminEvents.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No events added yet.</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {adminEvents.map((event) => (
                <div key={event.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors duration-200">
                  {editingEvent === event.id ? (
                    // Edit Mode
                    <form onSubmit={handleEditEvent} className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                          type="text"
                          placeholder="Event Title"
                          value={editEventData.title}
                          onChange={(e) => setEditEventData({...editEventData, title: e.target.value})}
                          className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                          required
                        />
                        <input
                          type="date"
                          value={editEventData.date}
                          onChange={(e) => setEditEventData({...editEventData, date: e.target.value})}
                          className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                          required
                        />
                        <input
                          type="time"
                          value={editEventData.time}
                          onChange={(e) => setEditEventData({...editEventData, time: e.target.value})}
                          className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                          required
                        />
                        <div className="relative">
                          <button
                            type="button"
                            onClick={() => setIsEditEventCategoryDropdownOpen(!isEditEventCategoryDropdownOpen)}
                            className="w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-purple-500 transition-colors duration-200 hover:border-gray-400 bg-white text-left flex items-center justify-between"
                          >
                            <div className="flex items-center">
                              {editEventData.category && EVENT_CATEGORY_OPTIONS.find(option => option.value === editEventData.category) ? (
                                <>
                                  {EVENT_CATEGORY_OPTIONS.find(option => option.value === editEventData.category).icon}
                                  <span className="ml-2">{EVENT_CATEGORY_OPTIONS.find(option => option.value === editEventData.category).label}</span>
                                </>
                              ) : (
                                <span className="text-gray-500">Select category...</span>
                              )}
                            </div>
                            <ChevronDown className="h-5 w-5 text-gray-400" />
                          </button>
                          
                          {/* Click outside to close */}
                          {isEditEventCategoryDropdownOpen && (
                            <div 
                              className="fixed inset-0 z-40" 
                              onClick={() => setIsEditEventCategoryDropdownOpen(false)}
                            ></div>
                          )}
                          
                          {isEditEventCategoryDropdownOpen && (
                            <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-xl shadow-lg max-h-60 overflow-auto">
                              {EVENT_CATEGORY_OPTIONS.map((option) => (
                                <button
                                  key={option.value}
                                  type="button"
                                  onClick={() => {
                                    setEditEventData({...editEventData, category: option.value});
                                    setIsEditEventCategoryDropdownOpen(false);
                                  }}
                                  className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center"
                                >
                                  <span className="mr-2">{option.icon}</span>
                                  <span>{option.label}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                      <textarea
                        placeholder="Event Description"
                        value={editEventData.description}
                        onChange={(e) => setEditEventData({...editEventData, description: e.target.value})}
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                        rows="3"
                        required
                      />
                      <div className="flex items-center gap-4">
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={editEventData.registration_required}
                            onChange={(e) => setEditEventData({...editEventData, registration_required: e.target.checked})}
                            className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                          />
                          <span className="text-sm text-gray-700">Registration Required</span>
                        </label>
                      </div>
                      {editEventData.registration_required && (
                        <input
                          type="text"
                          placeholder="Contact Info for Registration"
                          value={editEventData.contact_info}
                          onChange={(e) => setEditEventData({...editEventData, contact_info: e.target.value})}
                          className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                        />
                      )}
                      
                      {/* Event Gallery Folder */}
                      <div className="border-t pt-4 mt-4">
                        <h5 className="font-semibold mb-2 flex items-center gap-2">
                          <ImageIcon className="h-5 w-5 text-purple-600" />
                          Event Gallery (Google Drive Folder)
                        </h5>
                        <p className="text-xs text-gray-500 mb-3">
                          📁 Paste the share link of a Google Drive folder containing event photos and videos
                        </p>
                        <input
                          type="url"
                          placeholder="https://drive.google.com/drive/folders/..."
                          value={editEventData.gallery_folder_url}
                          onChange={(e) => setEditEventData({...editEventData, gallery_folder_url: e.target.value})}
                          className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                        />
                        {editEventData.gallery_folder_url && extractDriveFolderId(editEventData.gallery_folder_url) && (
                          <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
                            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                            Valid folder link detected
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Event Image URL (Google Drive)
                        </label>
                        <input
                          type="url"
                          placeholder="https://drive.google.com/file/d/YOUR_FILE_ID/view"
                          value={editEventData.image_url}
                          onChange={(e) => setEditEventData({...editEventData, image_url: e.target.value})}
                          className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Enter any Google Drive file URL. It will be automatically converted for display.
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="submit"
                          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
                        >
                          Save Changes
                        </button>
                        <button
                          type="button"
                          onClick={cancelEditEvent}
                          className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    // View Mode
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-bold text-lg text-gray-800">{event.title}</h4>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${{
                            'service': 'bg-blue-100 text-blue-800',
                            'prayer': 'bg-green-100 text-green-800',
                            'fellowship': 'bg-yellow-100 text-yellow-800',
                            'conference': 'bg-red-100 text-red-800',
                            'outreach': 'bg-purple-100 text-purple-800',
                            'youth': 'bg-pink-100 text-pink-800',
                            'children': 'bg-orange-100 text-orange-800',
                            'special': 'bg-indigo-100 text-indigo-800'
                          }[event.category] || 'bg-gray-100 text-gray-800'}`}>
                            {event.category}
                          </span>
                        </div>
                        <p className="text-gray-600 mb-2 flex items-center gap-4">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {new Date(event.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {event.time}
                          </span>
                        </p>
                        <p className="text-gray-700 mb-3">{event.description}</p>
                        {event.registration_required && (
                          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-3">
                            <p className="text-sm text-yellow-800 font-medium">Registration Required</p>
                            {event.contact_info && (
                              <p className="text-sm text-yellow-700">{event.contact_info}</p>
                            )}
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => startEditEvent(event)}
                          className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-lg transition-colors duration-200"
                          title="Edit Event"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => deleteEvent(event.id)}
                          className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg transition-colors duration-200"
                          title="Delete Event"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bible Study Management Section */}
        <div className="bg-white/80 backdrop-blur-sm rounded-lg shadow-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-bold text-gray-800">Manage Bible Study</h3>
            <span className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm font-medium">
              {adminBibleStudies.length} studies
            </span>
          </div>

          {/* Add New Bible Study Form */}
          <div className="bg-gray-50 rounded-lg p-6 mb-6">
            <h4 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Add New Bible Study
            </h4>
            <form onSubmit={handleAddBibleStudy} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="date"
                  value={newBibleStudy.date}
                  onChange={(e) => setNewBibleStudy({...newBibleStudy, date: e.target.value})}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  required
                />
                <input
                  type="text"
                  placeholder="Leader Name"
                  value={newBibleStudy.leader}
                  onChange={(e) => setNewBibleStudy({...newBibleStudy, leader: e.target.value})}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>
              <input
                type="text"
                placeholder="Topic (English)"
                value={newBibleStudy.topic}
                onChange={(e) => setNewBibleStudy({...newBibleStudy, topic: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                required
              />
              <input
                type="text"
                placeholder="Topic (Malayalam/Alternate)"
                value={newBibleStudy.topic_alternate}
                onChange={(e) => setNewBibleStudy({...newBibleStudy, topic_alternate: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="url"
                  placeholder="Google Meet Link"
                  value={newBibleStudy.meet_link}
                  onChange={(e) => setNewBibleStudy({...newBibleStudy, meet_link: e.target.value})}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
                <input
                  type="text"
                  placeholder="Meaning Code (e.g., ear-crfw-hjw)"
                  value={newBibleStudy.meet_code}
                  onChange={(e) => setNewBibleStudy({...newBibleStudy, meet_code: e.target.value})}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <input
                type="text"
                placeholder="Time Description (e.g., Gulf time : 8.00 pm | IST : 9.30 pm)"
                value={newBibleStudy.time_description}
                onChange={(e) => setNewBibleStudy({...newBibleStudy, time_description: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />

              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg flex items-center gap-2 transition-colors duration-200"
              >
                <Plus className="h-4 w-4" />
                Add Bible Study
              </button>
            </form>
          </div>
          
          {/* Existing Bible Studies List */}
          {adminBibleStudies.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No bible studies added yet.</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {adminBibleStudies.map((study) => (
                <div key={study.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors duration-200">
                  {editingBibleStudy === study.id ? (
                    // Edit Mode
                    <form onSubmit={handleEditBibleStudy} className="space-y-4">
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                          type="date"
                          value={editBibleStudyData.date}
                          onChange={(e) => setEditBibleStudyData({...editBibleStudyData, date: e.target.value})}
                          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                          required
                        />
                        <input
                          type="text"
                          placeholder="Leader Name"
                          value={editBibleStudyData.leader}
                          onChange={(e) => setEditBibleStudyData({...editBibleStudyData, leader: e.target.value})}
                          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                          required
                        />
                      </div>
                      <input
                        type="text"
                        placeholder="Topic (English)"
                        value={editBibleStudyData.topic}
                        onChange={(e) => setEditBibleStudyData({...editBibleStudyData, topic: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        required
                      />
                      <input
                        type="text"
                        placeholder="Topic (Malayalam/Alternate)"
                        value={editBibleStudyData.topic_alternate}
                        onChange={(e) => setEditBibleStudyData({...editBibleStudyData, topic_alternate: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      />
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                          type="url"
                          placeholder="Google Meet Link"
                          value={editBibleStudyData.meet_link}
                          onChange={(e) => setEditBibleStudyData({...editBibleStudyData, meet_link: e.target.value})}
                          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        />
                        <input
                          type="text"
                          placeholder="Meaning Code"
                          value={editBibleStudyData.meet_code}
                          onChange={(e) => setEditBibleStudyData({...editBibleStudyData, meet_code: e.target.value})}
                          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                      <input
                        type="text"
                        placeholder="Time Description"
                        value={editBibleStudyData.time_description}
                        onChange={(e) => setEditBibleStudyData({...editBibleStudyData, time_description: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      />

                      <div className="flex gap-2">
                        <button
                          type="submit"
                          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
                        >
                          Save Changes
                        </button>
                        <button
                          type="button"
                          onClick={cancelEditBibleStudy}
                          className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    // View Mode
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h4 className="font-bold text-lg text-gray-800">{study.topic}</h4>
                        <h5 className="text-gray-600 mb-2">{study.topic_alternate}</h5>
                        <p className="text-gray-600 mb-2">
                          <span className="font-semibold">Leader:</span> {study.leader} • 
                          <span className="font-semibold ml-2">Date:</span> {new Date(study.date).toLocaleDateString()}
                        </p>
                        <p className="text-sm text-gray-500 mb-1">{study.time_description}</p>
                        {study.meet_link && (
                          <a href={study.meet_link} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline text-sm block">
                            Join Link: {study.meet_link}
                          </a>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => startEditBibleStudy(study)}
                          className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-lg transition-colors duration-200"
                          title="Edit Bible Study"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => deleteBibleStudy(study.id)}
                          className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg transition-colors duration-200"
                          title="Delete Bible Study"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </BackgroundBeamsWithCollision>
  );

  // ---------------------------------------------------------------------------
  // Site shell
  // ---------------------------------------------------------------------------
  const isAdminRoute = location.pathname.startsWith('/admin');
  const sceneRoute = location.pathname === '/' || location.pathname === '/home' ? 'home' : 'page';
  const [sceneReady, setSceneReady] = useState(false);
  const handleSceneReady = useCallback(() => setSceneReady(true), []);

  useEffect(() => {
    // Never hold visitors on the intro if WebGL is slow to start.
    const id = setTimeout(() => setSceneReady(true), 4500);
    return () => clearTimeout(id);
  }, []);

  const pageTransition = {
    initial: { opacity: 0, y: 24, filter: 'blur(6px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } },
    exit: { opacity: 0, y: -16, filter: 'blur(6px)', transition: { duration: 0.35, ease: [0.7, 0, 0.84, 0] } },
  };

  const aboutNext = () => {
    if (aboutImagePool.length > 1) setAboutImageIndex((prev) => (prev + 1) % aboutImagePool.length);
  };
  const aboutImgLoad = () => {
    setAboutLoadedUrls((prev) => new Set(prev).add(aboutImageSrc));
    setAboutImageLoading(false);
  };
  const aboutImgError = () => {
    setAboutFailedUrls((prev) => new Set(prev).add(aboutImageSrc));
    if (aboutImageFallbackSrc && aboutImageFallbackSrc !== aboutImageSrc) {
      setAboutImageSrc(aboutImageFallbackSrc);
      return;
    }
    setAboutImageSrc('');
    setAboutImageLoading(false);
    if (aboutImagePool.length > 1) setTimeout(aboutNext, 300);
  };

  const homeElement = (
    <HomePage
      announcements={announcements}
      isAnnouncementsLoading={isAnnouncementsLoading}
      events={events}
      sermons={sermons}
      activeBibleStudy={activeBibleStudy}
      galleryItems={mainGalleryItems}
      heroImages={heroImages}
      onPoster={openPosterOverlay}
    />
  );

  return (
    <div className="site">
      {!isAdminRoute && <SceneLayer route={sceneRoute} onReady={handleSceneReady} />}
      <Loader done={!isLoading && (sceneReady || isAdminRoute)} />
      <SmoothScroll />
      <Cursor />
      <Nav />

      <main>
        <AnimatePresence mode="wait" onExitComplete={() => scrollToTop(true)}>
          <motion.div key={location.pathname} {...pageTransition}>
            <Routes location={location}>
              <Route path="/" element={homeElement} />
              <Route path="/home" element={homeElement} />
              <Route path="/knowgod" element={<KnowGodPage />} />
              <Route path="/media" element={<MediaPage sermons={sermons} loading={isMediaLoading} />} />
              <Route path="/announcements" element={<AnnouncementsPage announcements={announcements} loading={isAnnouncementsLoading} onPoster={openPosterOverlay} />} />
              <Route path="/events" element={<EventsPage events={events} loading={isEventsLoading} />} />
              <Route path="/events/:eventId" element={<EventDetailPage apiBase={API_BASE_URL} />} />
              <Route path="/gallery" element={<GalleryPage items={mainGalleryItems} loading={isMainGalleryLoading} />} />
              <Route
                path="/about"
                element={(
                  <AboutPage
                    image={aboutImageSrc}
                    imageIndex={aboutImageIndex}
                    poolSize={aboutImagePool.length}
                    onNext={aboutNext}
                    onImgLoad={aboutImgLoad}
                    onImgError={aboutImgError}
                  />
                )}
              />
              <Route path="/give" element={<GivePage />} />
              <Route
                path="/contact"
                element={(
                  <ContactPage
                    formData={formData}
                    setFormData={setFormData}
                    onChange={handleInputChange}
                    onSubmit={handleSubmit}
                    isSubmitting={isSubmitting}
                    submitMessage={submitMessage}
                    formRef={contactFormRef}
                  />
                )}
              />
              <Route
                path="/admin"
                element={<div className="admin-shell">{adminToken ? renderAdminDashboard() : renderAdminLogin()}</div>}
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

      {!isAdminRoute && <Footer />}

      <PosterOverlay
        open={isPosterOverlayOpen}
        data={posterOverlayData}
        loading={isPosterOverlayLoading}
        onLoaded={() => setIsPosterOverlayLoading(false)}
        onClose={closePosterOverlay}
      />

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[170]">
          <div className="bg-white text-gray-900 rounded-lg p-6 mx-4 max-w-sm w-full">
            <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-red-100 rounded-full">
              <LogOut className="h-6 w-6 text-red-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 text-center mb-2">Confirm Logout</h3>
            <p className="text-sm text-gray-500 text-center mb-6">
              Are you sure you want to log out of the admin panel? You'll need to enter your credentials again to access it.
            </p>
            <div className="flex space-x-3">
              <button onClick={cancelLogout} className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors duration-200">Cancel</button>
              <button onClick={confirmLogout} className="flex-1 px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors duration-200">Logout</button>
            </div>
          </div>
        </div>
      )}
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
