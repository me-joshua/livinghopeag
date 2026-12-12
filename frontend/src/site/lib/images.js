/**
 * Serves Cloudinary images in a modern format at a sensible size
 * (f_auto = WebP/AVIF where supported, q_auto = automatic quality, c_limit = never upscale).
 * Other hosts are returned unchanged.
 */
export const optimizeImageUrl = (url, width) => {
  if (!url || !url.includes('res.cloudinary.com') || !url.includes('/upload/') || url.includes('f_auto')) return url;
  const size = width ? `,c_limit,w_${width}` : '';
  return url.replace('/upload/', `/upload/f_auto,q_auto${size}/`);
};
