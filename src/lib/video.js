/*
 * Event trailer/teaser videos (optional, per event). Supported:
 *   - YouTube links: watch?v=, youtu.be/, /shorts/, /embed/  → privacy-enhanced embed
 *   - Direct video files: .mp4 / .webm / .ogg (https)         → <video>
 * Returns null for anything else, so bad links are ignored rather than embedded.
 */
export function parseVideo(url) {
  if (!url) return null;
  let u;
  try {
    u = new URL(url.trim());
  } catch {
    return null;
  }
  if (u.protocol !== 'https:') return null;
  const host = u.hostname.replace(/^www\.|^m\./, '');
  let id = '';
  if (host === 'youtu.be') id = u.pathname.slice(1);
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    id = u.searchParams.get('v') || u.pathname.match(/^\/(?:shorts|embed|live)\/([^/?#]+)/)?.[1] || '';
  }
  if (id) {
    return /^[\w-]{11}$/.test(id)
      ? { type: 'youtube', id, embed: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`, thumb: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` }
      : null;
  }
  if (/\.(mp4|webm|ogg)$/i.test(u.pathname)) return { type: 'file', src: u.href };
  return null;
}

export const hasVideo = (event) => !!parseVideo(event?.video);
