## Internationalization (i18n)

### Description

Lauzanimo supports three languages: French (default), English and German. Users can change the language directly from the footer without logging out.

### Technical choices

We chose `next-intl` because it integrates easily with Next.js and supports both Server and Client Components. It also provides pluralization, dynamic translations and locale management.

Additional libraries:

- `react-day-picker`: customizable multilingual date picker.
- `date-fns`: localized date formatting.

### Implementation

- Translation files are stored in `messages/fr.json`, `messages/en.json` and `messages/de.json`.
- Translation keys are organized into namespaces following the frontend architecture.
- `useTranslations()` and `getTranslations()` retrieve translated texts.
- `useLocale()` retrieves the currently selected language.
- `NextIntlClientProvider` makes translations available to Client Components.
- The `NEXT_LOCALE` cookie stores the user's language preference for one year.
- French is used as the default language when no valid preference is available.

### Instructions

To add or modify a translation:

1. Identify the corresponding namespace.
2. Add or update the translation key in all three JSON files.
3. Use the translation key in the corresponding component.
4. Test the result in all supported languages.

### Resources

- [next-intl documentation](https://next-intl.dev/docs/getting-started)
- [Next.js documentation](https://nextjs.org/docs)
- [React DayPicker documentation](https://daypicker.dev/)
- [date-fns documentation](https://date-fns.org/)