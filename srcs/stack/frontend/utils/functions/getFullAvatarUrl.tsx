export function getFullAvatarUrl(url?: string): string | undefined {
    if (!url) return undefined;
    if (url.startsWith('blob:')) return url;
    return url.replace(/^https?:\/\/[^/]+/, '');
}