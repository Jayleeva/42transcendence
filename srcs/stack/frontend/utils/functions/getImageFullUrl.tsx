export function getImageUrl(url?: string | null): string | undefined {
    if (!url) return undefined;
    if (url.startsWith('blob:')) return url;
    return url.replace(/^https?:\/\/[^/]+/, '');
}

export function getImageFullUrl(url?: string | null): string | undefined {
    if (!url) return undefined;
    if (url.startsWith('http//localhost:8000')) return url;
    return "http://localhost:8000" + url;
}