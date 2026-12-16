const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/tiff',
    'image/avif',
    'image/gif',
];

export function validateImage(file: File): string | null {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type))
        return 'INVALID_FILE_TYPE';

    if (file.size > MAX_IMAGE_SIZE)
        return 'FILE_TOO_LARGE';

    return null;
}