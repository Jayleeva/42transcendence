export function formatTime(time: string | Date): string | undefined {
    const date = new Date(time);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();

    if (isToday) {
      return date.toLocaleTimeString('fr-CH', { hour: '2-digit', minute: '2-digit' });
    }

    return date.toLocaleDateString('fr-CH', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  }