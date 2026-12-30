# Living Hope Assemblies of God

Website for **Living Hope Assemblies of God (Living Hope AG), Oman**: [livinghopeagoman.com](https://livinghopeagoman.com)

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
- Sermons and media (YouTube and Vimeo), with embedded playback. New videos on the church's YouTube channel appear by themselves.
- Events with detail pages and Google Drive photo albums.
- Gallery: a 3D carousel, a paginated photo grid and a full-screen viewer. It combines uploaded photos with every event album.
- Read the Bible: the whole Bible in English, Malayalam, Hindi and Tamil, with the NIV once its key is set (see [Bible versions](#bible-versions)). It remembers each visitor's version and last chapter.
- About, Know God, Give and Contact pages. The contact form is validated, rate-limited and protected by a honeypot field.
- All dates and times are handled in **Oman time (UTC+4)**, so visitors in other time zones see the correct day.
- Respects reduced-motion settings and works on phones, tablets and desktops.

**Admin panel** (`/admin`)

- Sign-in with an expiring session and an inactivity timeout.
- Manage sermons (with YouTube auto-fill), events, announcements (with poster upload), Bible studies and gallery photos.
- Read, mark and delete contact messages, with a one-click WhatsApp reply.
- Direct-to-storage image uploads, validated for type and size.
- A [Telegram bot](#telegram-bot) that adds the weekly Bible study when its usual message is pasted into a chat with the bot.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, React Router, Vite, Tailwind CSS, Framer Motion |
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
│   │   ├── admin.js       # Authenticated admin API
│   │   └── telegram.js    # Telegram bot webhook (adds Bible studies)
│   ├── bibleStudyMessage.js  # Reads the weekly Bible study message
│   ├── scripts/telegram-webhook.js  # Registers the bot's webhook with Telegram
│   ├── database.js        # Supabase data layer
│   ├── auth.js            # JWT creation and verification
│   ├── storage.js         # Upload validation and Supabase/Cloudinary storage
│   ├── rateLimit.js       # Per-IP rate limiter
│   └── .env.example
└── frontend/
    ├── index.html
    ├── public/images/     # Hero images and logo
    ├── public/scripture/  # Bible text, one file per book (generated)
    ├── scripts/build-bible.mjs  # Turns a downloaded translation into those files
    └── src/
        ├── App.jsx        # Routing, data loading and the admin panel
        ├── lib/api.js     # API base URL
        ├── components/    # Gallery lightbox
        └── site/
            ├── pages/     # Home, Events, Media, Gallery, About, Contact, ...
            ├── ui/        # Navigation, footer, cards, motion helpers, toasts
            ├── three/     # 3D background scene
            ├── lib/       # Date/time (Oman), media and image helpers
            ├── bible/     # Bible versions, books and styles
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
| `TELEGRAM_WEBHOOK_SECRET` | For the bot | Shared secret Telegram sends with each message. The bot is off while this is unset. |
| `TELEGRAM_ALLOWED_USER_IDS` | For the bot | Comma-separated Telegram user IDs allowed to use the bot. They are also told about new videos. |
| `TELEGRAM_BOT_TOKEN` | For the bot | Bot token from @BotFather. Lets the bot write about new videos; also needed where you run `npm run telegram:webhook`. |
| `CRON_SECRET` | For YouTube | Long random string that protects the daily YouTube check. New videos are not added while this is unset. |

### Frontend (`frontend/.env.local`)

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Backend URL with no trailing slash. `REACT_APP_API_URL` is still accepted. |
| `VITE_YOUVERSION_APP_KEY` | Optional. Free YouVersion Platform app key that turns on the NIV. It is visible in the browser, as YouVersion intends. |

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
| POST | `/telegram/webhook` | Telegram bot updates (requires the `X-Telegram-Bot-Api-Secret-Token` header) |
| GET / POST | `/youtube/hub` | YouTube's hub confirms itself, then reports new videos (signed) |
| GET | `/youtube/daily` | Daily YouTube check, run by Vercel (requires `CRON_SECRET`) |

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

### Telegram bot

Paste the weekly Bible study message into a private chat with the bot, and it is saved to `bible_studies`, the same table the admin panel edits. The bot replies with what it saved and when the study will show on the home page. The message format is:

```
Bible Study-22/12/2026
Lead by: Pr. Name

Today's topic:
 *" Romans"*
 *"റോമാർക്ക് എഴുതിയ ലേഖനം "*

To join the meeting on Google Meet, click this link:
https://meet.google.com/ear-crfw-hjw
Or open Meet and enter this code: ear-crfw-hjw

Gulf time : 8.00 pm
IST : 9.30 pm ( India)
London: 4.00 pm
New york: 11.00 am
```

The date is day/month/year. The date, topic and leader are required, as in the admin panel. Dates that have passed are refused. A second message for the same date updates that study instead of adding another. Editing the message in Telegram has the same effect. Code: `backend/bibleStudyMessage.js` (reading the message) and `backend/routes/telegram.js` (the webhook).

One-time setup:

1. In Telegram, message **@BotFather**, send `/newbot` and keep the token it gives you.
2. Generate a secret: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
3. In the backend's Vercel project, add `TELEGRAM_WEBHOOK_SECRET` (the secret), `TELEGRAM_BOT_TOKEN` (the token) and `TELEGRAM_ALLOWED_USER_IDS` (leave it empty for now), then redeploy.
4. In `backend/.env`, set `TELEGRAM_BOT_TOKEN` and the same `TELEGRAM_WEBHOOK_SECRET`, then run `npm run telegram:webhook -- https://<backend address>`.
5. Send `/start` to the bot. It replies with your Telegram user ID. Put that ID (and any others, comma-separated) in `TELEGRAM_ALLOWED_USER_IDS` and redeploy.

Run `npm run telegram:webhook` with no address to see the webhook's status and Telegram's last error.

### YouTube videos

New videos on [@LivingHopeAGOman](https://www.youtube.com/@LivingHopeAGOman) are added to the Media page by themselves, usually within minutes, and the bot tells the admins. Code: `backend/youtube.js` and `backend/routes/youtube.js`.

- **Speaker:** end the title with `| Pr. Name Surname` and that name is copied exactly. It must start with a title such as Pr., Rev., Dr., Bro. or Sis., or be a name already used for one of the channel's videos. Otherwise the video goes up without a speaker and the bot asks who it was. Names are never guessed or corrected.
- **Changes:** a video is only ever added once. Edits in the admin panel are kept, and a deleted video does not come back. Changing a title on YouTube later does not change the website.
- **Description:** YouTube often announces a video before its description is ready. The video goes up at once, and the next check fills in the blank. Only blank descriptions of videos from the last 7 days are filled in, so text you wrote is never replaced.
- **Premieres and scheduled streams** wait until they can be watched. The morning check then adds them, or send `/videos` to the bot to add them at once.
- **How it hears about videos:** YouTube's hub calls `/api/youtube/hub`. Vercel runs `/api/youtube/daily` each morning to add anything missed and renew the hub, which stops after 10 days otherwise. Send `/videos` to the bot to check at once.
- **Setup:** set `CRON_SECRET` and `TELEGRAM_BOT_TOKEN` in the backend's Vercel project, redeploy, then run `npm run telegram:webhook -- https://<backend address>` again so the buttons work.
- The list of videos already handled is kept in a private Supabase storage bucket, `site-state`, which is created on first use.

### Bible versions

The Bible page (`/bible`, `/bible/john/3`, `/bible/john/3?v=ml`) uses two kinds of version, listed in `frontend/src/site/bible/versions.js`:

- **Stored on this site:** BSB and KJV (public domain), Malayalam, Hindi and Tamil (Creative Commons BY-SA, so their copyright lines must stay on the page). They are plain files in `frontend/public/scripture/`, so they need no account, database or paid storage.
- **NIV:** copyrighted by Biblica, so it must never be saved in this repository. It is loaded live from YouVersion. It stays hidden until a key is set, and then becomes the version new visitors see first. If YouVersion is unreachable, they see the BSB instead. The NIV may only be shown unchanged, free of charge, and with its footnotes, copyright lines and Biblica link, so do not remove those.

To turn on the NIV:

1. Sign up at [platform.youversion.com](https://platform.youversion.com) (free) and register an app for the website.
2. Accept the **Biblica Fast-track Bible License**, which covers the New International Version (version 111). Until then YouVersion answers `403 Forbidden` for its chapters.
3. Copy the App Key into `VITE_YOUVERSION_APP_KEY` in the frontend's Vercel project, then redeploy.

To add another free translation, download its `_usfm.zip` from [ebible.org](https://ebible.org) (public domain or Creative Commons only), unzip it outside this project, then run this from `frontend` and add the version to `versions.js`:

```bash
node scripts/build-bible.mjs te /path/to/tel2017_usfm
```

If a publisher's file has a wrong chapter, put the right one in `frontend/scripts/bible-fixes/<version id>-<BOOK>.usfm` and the script uses it instead. `ml-TIT.usfm` is there because the Malayalam source repeats Titus 1 as chapters 2 and 3.

Set `verseLines: true` on a version whose source has few paragraph breaks, so each verse starts on its own line. Malayalam text uses the Manjari font across the whole site; each language's reading font is set in `bible.css`.

### Search engines

The frontend build writes one HTML file per public page, plus `404.html`, `sitemap.xml` and `robots.txt`. When you add a page, also add its title and description to `PAGES` in `frontend/src/site/seo.js`, or direct visits to it will return 404. Bible stories are added automatically.

## Security notes

- Admin sign-in is rate-limited and returns the same error for unknown, wrong-password and disabled accounts.
- Uploads accept only JPEG, PNG, WebP, GIF and AVIF images up to 15 MB.
- The API sends security headers, limits request bodies to 100 KB and only accepts the origins in `CORS_ORIGINS`.
- Rate limits are held in memory per server instance, which stops casual abuse but is not a hard global limit.
- The admin session token is kept in the browser's local storage.
- The Telegram webhook only accepts requests carrying `TELEGRAM_WEBHOOK_SECRET`, only acts on private messages from `TELEGRAM_ALLOWED_USER_IDS`, and is switched off while the secret is unset.

## Maintenance

- **Changing the copy:** static text lives in `frontend/src/site/content.js` and `frontend/src/site/lib/time.js` (weekly gatherings and times).
- **Hero images:** replace the files in `frontend/public/images/hero/`, around 2000 px wide, to keep the site fast.
- **Church name:** always "Living Hope **Assemblies** of God".

© Living Hope Assemblies of God. All rights reserved.
