/**
 * Search titles and descriptions, one entry per public page.
 * Used at build time (seo-plugin.js writes a real HTML file per page, plus
 * sitemap.xml and robots.txt) and in the browser when moving between pages.
 * A new page MUST be added here: pages without an entry return 404 on a direct visit.
 */
import { CHURCH, NAV } from './content';
import { STORIES } from './learn/stories';

export const SITE_URL = 'https://livinghopeagoman.com';
export const SHARE_IMAGE = `${SITE_URL}/images/logo/lhag-logo.png`;

const suffix = ` | ${CHURCH.name} Oman`;

export const PAGES = [
  {
    path: '/',
    title: 'Living Hope AG Oman | Living Hope Assemblies of God',
    description: 'Living Hope Assemblies of God (Living Hope AG) is a Christian church family in Oman. Join us for worship every Friday at 10:00 AM, with Sunday School at 9:00 AM.',
  },
  { path: '/learn', title: `Learn Bible: Interactive Bible Stories${suffix}`, description: 'Bible stories you can watch, tap and play through, for children and grown-ups together, from Living Hope AG Oman.' },
  ...STORIES.map((s) => ({ path: `/learn/${s.slug}`, title: `${s.title} (${s.ref})${suffix}`, description: s.blurb })),
  { path: '/bible', title: `Read the Bible in English, Malayalam, Hindi and Tamil${suffix}`, description: 'Read the whole Bible online for free in English, Malayalam, Hindi and Tamil with Living Hope Assemblies of God, Oman.' },
  { path: '/knowgod', title: `Know God${suffix}`, description: 'Five truths at the heart of the Christian faith: how to know God and begin a relationship with Jesus Christ.' },
  { path: '/media', title: `Sermons and Media${suffix}`, description: 'Sermons, worship and teaching from Living Hope AG Oman. Watch, listen and share.' },
  { path: '/events', title: `Events${suffix}`, description: 'Conferences, fellowships, outreach and special services at Living Hope Assemblies of God, Oman.' },
  { path: '/announcements', title: `Announcements${suffix}`, description: 'Notices, schedule changes and news from the Living Hope AG church family in Oman.' },
  { path: '/gallery', title: `Gallery${suffix}`, description: 'Photos of worship, fellowship and everyday life at Living Hope AG Oman.' },
  { path: '/about', title: `About Us${suffix}`, description: 'Living Hope Assemblies of God is a community of believers in Oman, passionate about experiencing and sharing the life-changing love of Jesus Christ.' },
  { path: '/give', title: `Give${suffix}`, description: 'Support the ministry of Living Hope Assemblies of God, Oman.' },
  { path: '/contact', title: `Contact Us${suffix}`, description: 'Plan a visit, ask for prayer or get in touch with Living Hope Assemblies of God, Oman.' },
];

const missing = NAV.filter((n) => !PAGES.some((p) => p.path === n.to));
if (missing.length) throw new Error(`Add to PAGES in src/site/seo.js: ${missing.map((n) => n.to).join(', ')}`);

export const pageUrl = (path) => `${SITE_URL}${path}`;

export const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: CHURCH.name,
      alternateName: [CHURCH.long, 'Living Hope AG Oman', 'LHAG'],
      publisher: { '@id': `${SITE_URL}/#church` },
    },
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#church`,
      name: CHURCH.long,
      alternateName: [CHURCH.name, 'Living Hope AG Oman'],
      url: `${SITE_URL}/`,
      logo: SHARE_IMAGE,
      email: CHURCH.email,
      telephone: CHURCH.phones.map((p) => p.tel),
      sameAs: Object.values(CHURCH.socials),
    },
  ],
};

const setMeta = (attr, key, content) => {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

/** Keep the tab title, description and canonical link right after in-app navigation. */
export const applyPageMeta = ({ path, title, description }) => {
  document.title = title;
  setMeta('name', 'description', description);
  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', description);
  setMeta('property', 'og:url', pageUrl(path));
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.appendChild(link);
  }
  link.href = pageUrl(path);
};
