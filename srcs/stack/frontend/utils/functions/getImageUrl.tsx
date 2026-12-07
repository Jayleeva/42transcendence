export function getImageUrl(url?: string | null): string | undefined {
    if (!url) return undefined;
    if (url.startsWith('blob:')) return url;
    return url.replace(/^https?:\/\/[^/]+/, '');
}

