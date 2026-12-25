/**
 * Authenticated File Download Helper
 * Fetches files using Bearer JWT authentication from localStorage,
 * and triggers native browser save/download with accurate Content-Disposition filename.
 */
export async function downloadAuthenticatedFile(
  url: string,
  fallbackFilename: string
): Promise<boolean> {
  try {
    const token = localStorage.getItem('academia_x_token');
    const headers: Record<string, string> = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(url, { headers });
    if (!res.ok) {
      throw new Error(`Server returned HTTP ${res.status}: ${res.statusText}`);
    }

    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('text/html')) {
      throw new Error('Server returned HTML instead of a valid document file');
    }

    let filename = fallbackFilename;
    const disposition = res.headers.get('content-disposition');
    if (disposition && disposition.includes('filename=')) {
      const match = disposition.match(/filename="?([^";]+)"?/);
      if (match && match[1]) {
        filename = match[1];
      }
    }

    const blob = await res.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => window.URL.revokeObjectURL(blobUrl), 2000);
    return true;
  } catch (err: any) {
    console.warn('[DOWNLOAD WARNING] Falling back to direct URL navigation:', err.message);
    const token = localStorage.getItem('academia_x_token');
    const separator = url.includes('?') ? '&' : '?';
    const fallbackUrl = token ? `${url}${separator}token=${encodeURIComponent(token)}` : url;
    window.open(fallbackUrl, '_blank');
    return false;
  }
}
