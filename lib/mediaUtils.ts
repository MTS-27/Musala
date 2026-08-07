/**
 * Utility function to format, validate, and convert shareable video URLs
 * into embeddable / direct player-compatible URLs.
 */
export function formatVideoUrl(url: string): string {
  if (!url) return '';
  let trimmed = url.trim();

  // Relative path (local uploads) or blob URLs
  if (trimmed.startsWith('/') || trimmed.startsWith('blob:')) {
    return trimmed;
  }

  // Prepend https:// if protocol is missing (e.g. user pasted www.youtube.com/...)
  if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
    trimmed = 'https://' + trimmed;
  }

  // YouTube watch links (e.g. https://www.youtube.com/watch?v=VIDEO_ID)
  if (trimmed.includes('youtube.com/watch')) {
    try {
      const parsed = new URL(trimmed);
      const v = parsed.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}`;
    } catch (e) {
      const match = trimmed.match(/v=([a-zA-Z0-9_-]+)/);
      if (match && match[1]) return `https://www.youtube.com/embed/${match[1]}`;
    }
  }

  // YouTube short links (e.g. https://youtu.be/VIDEO_ID)
  if (trimmed.includes('youtu.be/')) {
    const videoId = trimmed.split('youtu.be/')[1]?.split('?')[0]?.split('&')[0];
    if (videoId) return `https://www.youtube.com/embed/${videoId}`;
  }

  // YouTube Shorts (e.g. https://www.youtube.com/shorts/VIDEO_ID)
  if (trimmed.includes('youtube.com/shorts/')) {
    const videoId = trimmed.split('youtube.com/shorts/')[1]?.split('?')[0]?.split('&')[0];
    if (videoId) return `https://www.youtube.com/embed/${videoId}`;
  }

  // Google Drive preview links
  if (trimmed.includes('drive.google.com/file/d/')) {
    const fileId = trimmed.split('/file/d/')[1]?.split('/')[0];
    if (fileId) return `https://drive.google.com/file/d/${fileId}/preview`;
  }
  if (trimmed.includes('drive.google.com/open?id=')) {
    const fileId = trimmed.split('id=')[1]?.split('&')[0];
    if (fileId) return `https://drive.google.com/file/d/${fileId}/preview`;
  }

  // Dropbox links
  if (trimmed.includes('dropbox.com')) {
    trimmed = trimmed.replace('dl=0', 'raw=1');
  }

  return trimmed;
}
