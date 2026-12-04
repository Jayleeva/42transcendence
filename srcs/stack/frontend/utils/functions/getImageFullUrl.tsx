export function getImageFullUrl(url?: string | null): string | undefined {
    if (!url) return undefined;
    if (url.startsWith('blob:')) return url;
    console.log("url = ", url);
    return url.replace(/^https?:\/\/[^/]+/, '');
}