// Ensures static assets work on both localhost (/) AND GitHub Pages subpaths (/dawra./)
export function assetUrl(url?: string | null): string {
  if (!url) return '';
  if (
    url.startsWith('data:') ||
    url.startsWith('blob:') ||
    url.startsWith('http://') ||
    url.startsWith('https://')
  ) {
    return url;
  }
  if (url.startsWith('/images/')) {
    return `.${url}`;
  }
  return url;
}
