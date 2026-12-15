export function formatTime(time: string | Date, locale: string, alwaysShowDate = false): string | undefined {
    const date = new Date(time);
    const now = new Date();
    const timeZone = 'Europe/Zurich';

    const isToday = date.toLocaleDateString(locale, { timeZone }) ===
                    now.toLocaleDateString(locale, { timeZone });

    if (isToday && !alwaysShowDate) {
      return date.toLocaleTimeString(locale, {
        hour: '2-digit',
        minute: '2-digit',
        timeZone,
      });
    }

    return date.toLocaleDateString(locale, {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      timeZone,
    });
}