import { useTranslations } from 'next-intl';

type ApiError = {
    field?: string;
    code: string;
};

export function translateErrors(
    errors: ApiError[] | null | undefined,
    t: ReturnType<typeof useTranslations<'Errors'>>
): string {
    if (!Array.isArray(errors) || errors.length === 0)
        return t('INTERNAL_SERVER_ERROR');

    return errors.map((error) => {
        if (error?.code && t.has(error.code))
            return t(error.code);

        return t('INTERNAL_SERVER_ERROR');
    }).join('\n');
}