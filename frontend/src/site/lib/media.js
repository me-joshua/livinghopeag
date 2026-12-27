import { extractDriveFileId } from './drive';

const YOUTUBE_ID = /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:attribution_link\?\S*?\/)?(?:(?:embed|shorts|live|v|e|watch)\/|(?:watch\/?)?\?(?:[^\s#]*[&;])?v=))(?!videoseries|live_stream)([\w-]{11})(?![\w-])/i;

/** Video id from any kind of YouTube link: watch, share, Shorts, live, embed, mobile, music, or one wrapped in a redirect. */
export const youTubeId = (url) => {
  const text = url || '';
  const direct = text.match(YOUTUBE_ID);
  if (direct) return direct[1];
  try {
    return decodeURIComponent(text).match(YOUTUBE_ID)?.[1] || null;
  } catch {
    return null; // a stray % that is not an encoded character
  }
};

export const youTubeUrl = (id) => `https://www.youtube.com/watch?v=${id}`;

const vimeoId = (url = '') => url.match(/vimeo\.com\/(?:video\/)?(\d+)/)?.[1] || null;

export const getEmbedUrl = (url, autoplay = false) => {
  if (!url) return '';
  const yt = youTubeId(url);
  if (yt) return `https://www.youtube.com/embed/${yt}?rel=0&modestbranding=1${autoplay ? '&autoplay=1' : ''}`;
  const vm = vimeoId(url);
  if (vm) return `https://player.vimeo.com/video/${vm}${autoplay ? '?autoplay=1' : ''}`;
  if (url.includes('drive.google.com')) {
    const id = url.match(/\/file\/d\/([\w-]+)/)?.[1];
    if (id) return `https://drive.google.com/file/d/${id}/preview`;
  }
  return url;
};

export const canEmbedVideo = (url) =>
  !!url && /youtube\.com|youtu\.be|vimeo\.com|drive\.google\.com/.test(url);

export const getDirectLink = (url) => {
  if (!url) return '';
  const id = url.includes('drive.google.com') ? url.match(/\/file\/d\/([\w-]+)/)?.[1] : null;
  return id ? `https://drive.google.com/file/d/${id}/view` : url;
};

export const getVideoThumbnail = (url) => {
  if (!url) return null;
  const yt = youTubeId(url);
  if (yt) return `https://i.ytimg.com/vi/${yt}/hqdefault.jpg`;
  if (url.includes('drive.google.com')) {
    const id = extractDriveFileId(url);
    if (id) return `https://lh3.googleusercontent.com/d/${id}=w1280`;
  }
  return null;
};

/** Event cover image URL with a thumbnail fallback (Drive-hosted). */
export const eventImage = (url, size = 1200) => {
  const id = extractDriveFileId(url);
  if (!id) return { src: url || '', fallback: '' };
  return {
    src: `https://drive.google.com/thumbnail?sz=w${size}&id=${id}`,
    fallback: `https://lh3.googleusercontent.com/d/${id}=w${size}`,
  };
};
