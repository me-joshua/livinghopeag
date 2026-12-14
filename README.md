# Living Hope Assemblies of God

Website for **Living Hope Assemblies of God (Living Hope AG), Oman**: [www.livinghopeagoman.com](https://www.livinghopeagoman.com)

A React single-page site with an animated 3D hero, backed by an Express API. Church leaders manage everything (sermons, events, announcements, the gallery and Bible studies) from a built-in admin panel, so no code changes are needed to update the site.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Node](https://img.shields.io/badge/Node-22.x-339933?logo=node.js&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-database-3FCF8E?logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Hosted_on-Vercel-000000?logo=vercel)

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [API overview](#api-overview)
- [Deployment](#deployment)
- [Security notes](#security-notes)
- [Maintenance](#maintenance)

## Features

**Public site**

- Home page with a live countdown to the next gathering, the upcoming Bible study, latest message, announcements and events.
- Sermons and media (YouTube and Vimeo), with embedded playback.
- Events with detail pages and Google Drive photo albums.
- Gallery: a 3D carousel, a paginated photo grid and a full-screen viewer. It combines uploaded photos with every event album.
- About, Know God, Give and Contact pages. The contact form is validated, rate-limited and protected by a honeypot field.
- All dates and times are handled in **Oman time (UTC+4)**, so visitors in other time zones see the correct day.
- Respects reduced-motion settings and works on phones, tablets and desktops.

**Admin panel** (`/admin`)

- Sign-in with an expiring session and an inactivity timeout.
- Manage sermons (with YouTube auto-fill), events, announcements (with poster upload), Bible studies and gallery photos.
- Read, mark and delete contact messages, with a one-click WhatsApp reply.
- Direct-to-storage image uploads, validated for type and size.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, React Router, Vite, Tailwind CSS, Framer Motion, Lenis smooth scrolling |
| 3D | three.js via `@react-three/fiber` and `drei` |
| Backend | Node.js 22, Express |
| Database | Supabase (PostgreSQL) |
| Images | Supabase Storage and Cloudinary (uploads are balanced between them) |
| Event albums | Google Drive API |
| Hosting | Vercel (frontend and backend as two projects) |

## Project structure

```
.
├── backend/
│   ├── server.js          # Express app: security headers, CORS, error handling
│   ├── routes/
│   │   ├── public.js      # Public API (read-only content, contact form, Drive albums)
│   │   └── admin.js       # Authenticated admin API
│   ├── database.js        # Supabase data layer
│   ├── auth.js            # JWT creation and verification
│   ├── storage.js         # Upload validation and Supabase/Cloudinary storage
│   ├── rateLimit.js       # Per-IP rate limiter
│   └── .env.example
└── frontend/
    ├── index.html
    ├── public/images/     # Hero images and logo
    └── src/
        ├── App.jsx        # Routing, data loading and the admin panel
        ├── lib/api.js     # API base URL
        ├── components/    # Gallery lightbox
        └── site/
            ├── pages/     # Home, Events, Media, Gallery, About, Contact, ...
            ├── ui/        # Navigation, footer, cards, motion helpers, toasts
            ├── three/     # 3D background scene
            ├── lib/       # Date/time (Oman), media and image helpers
            ├── content.js # Static copy
            └── site.css   # Site styles
```

## Getting started

**Requirements:** Node.js 22 and npm 10, plus a Supabase project.

```bash
git clone https://github.com/me-joshua/livinghopeag.git
cd livinghopeag

# Backend (http://localhost:8001)
cd backend
npm install
cp .env.example .env        # then fill in the values
npm run dev

# Frontend (http://localhost:3000), in a second terminal
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Useful frontend commands:

```bash
npm run build      # production build into frontend/build
npm run preview    # serve the production build locally
npm run lint       # ESLint
```

The database tables used are `admin_users`, `announcements`, `bible_studies`, `contact_forms`, `events`, `gallery_images` and `media`, plus a storage bucket for images. The schema is managed in Supabase and is not stored in this repository.

## Configuration

Never commit real values. `.env` files are git-ignored.

### Backend (`backend/.env`)

| Variable | Required | Purpose |
| --- | --- | --- |
| `SUPABASE_URL` | Yes | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-side Supabase key (keep secret) |
| `JWT_SECRET_KEY` | Yes | Secret used to sign admin sessions. Use a long random string. |
| `CORS_ORIGINS` | Yes in production | Comma-separated website origins allowed to call the API |
| `JWT_ACCESS_TOKEN_EXPIRE_MINUTES` | No | Admin session length (default 1440) |
| `GOOGLE_DRIVE_API_KEY` | No | Enables event photo albums |
| `SUPABASE_STORAGE_BUCKET` | No | Storage bucket name (default `gallery`) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | No | Enables Cloudinary uploads |
| `CLOUDINARY_FOLDER`, `CLOUDINARY_ANNOUNCEMENT_FOLDER` | No | Cloudinary folders |
| `SERVER_HOST`, `SERVER_PORT` | No | Local server binding (default `0.0.0.0:8001`) |

### Frontend (`frontend/.env.local`)

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Backend URL with no trailing slash. `REACT_APP_API_URL` is still accepted. |

## API overview

All responses use the shape `{ "success": true, "data": ... }` or `{ "success": false, "error": "..." }`.

**Public** (`/api`)

| Method | Path | Description |
| --- | --- | --- |
| GET | `/announcements`, `/events`, `/events/:id`, `/media` | Published content |
| GET | `/gallery` | Uploaded gallery photos |
| GET | `/bible-study` | Next upcoming Bible study |
| GET | `/events/:id/gallery` | Photos from one event's Drive album |
| GET | `/event-photos` | Photos from every event album (cached for 5 minutes) |
| POST | `/contact` | Contact form (5 per hour per IP) |
| GET | `/health` (outside `/api`) | Health check |

**Admin** (`/api/admin`, requires `Authorization: Bearer <token>` except login)

| Method | Path | Description |
| --- | --- | --- |
| POST | `/login` | Sign in (10 attempts per 15 minutes per IP) |
| POST | `/extract-youtube` | Look up a YouTube video's details |
| GET / POST / PUT / DELETE | `/events`, `/media`, `/announcements`, `/bible-studies` | Manage content |
| GET / DELETE | `/contact-forms` | Read and delete messages (`PATCH /:id/read` marks one read) |
| GET / DELETE / PUT | `/gallery`, `/gallery/:id/caption` | Manage gallery photos |
| POST | `/gallery/upload-intent`, `/gallery/confirm`, `/announcements/upload-intent` | Upload flow |

## Deployment

Deploy two Vercel projects from this repository:

1. **Backend**: root directory `backend`. Add the backend environment variables above, including `CORS_ORIGINS` set to the frontend's address.
2. **Frontend**: root directory `frontend`, framework Vite, output directory `build`. Add `VITE_API_URL` pointing at the backend's address.

Pushing to `main` triggers a redeploy of both. Deploy the backend and frontend together when a change touches both.

### Search engines

The frontend build writes one HTML file per public page, plus `404.html`, `sitemap.xml` and `robots.txt`. When you add a page, also add its title and description to `PAGES` in `frontend/src/site/seo.js`, or direct visits to it will return 404. Bible stories are added automatically.

## Security notes

- Admin sign-in is rate-limited and returns the same error for unknown, wrong-password and disabled accounts.
- Uploads accept only JPEG, PNG, WebP, GIF and AVIF images up to 15 MB.
- The API sends security headers, limits request bodies to 100 KB and only accepts the origins in `CORS_ORIGINS`.
- Rate limits are held in memory per server instance, which stops casual abuse but is not a hard global limit.
- The admin session token is kept in the browser's local storage.

## Maintenance

- **Changing the copy:** static text lives in `frontend/src/site/content.js` and `frontend/src/site/lib/time.js` (weekly gatherings and times).
- **Hero images:** replace the files in `frontend/public/images/hero/`, around 2000 px wide, to keep the site fast.
- **Church name:** always "Living Hope **Assemblies** of God".

© Living Hope Assemblies of God. All rights reserved.
