function parseDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDateRange(start, end) {
  const startDate = parseDate(start);
  const endDate = parseDate(end);
  if (!startDate) return 'Date to be announced';

  const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric' });
  const month = new Intl.DateTimeFormat('en-GB', { month: 'short' });
  const year = new Intl.DateTimeFormat('en-GB', { year: 'numeric' });

  if (!endDate || startDate.toDateString() === endDate.toDateString()) {
    return `${day.format(startDate)} ${month.format(startDate)} ${year.format(startDate)}`;
  }

  const sameMonth = startDate.getMonth() === endDate.getMonth() && startDate.getFullYear() === endDate.getFullYear();
  if (sameMonth) {
    return `${day.format(startDate)}–${day.format(endDate)} ${month.format(startDate)} ${year.format(startDate)}`;
  }

  return `${day.format(startDate)} ${month.format(startDate)} – ${day.format(endDate)} ${month.format(endDate)} ${year.format(endDate)}`;
}

export function formatDay(value) {
  const date = parseDate(value);
  if (!date) return 'Date to be announced';
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatClock(value) {
  const date = parseDate(value);
  if (!date) return '--:--';
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

export function formatSlot(start, end) {
  return `${formatClock(start)}–${formatClock(end)}`;
}

export function dayKey(value) {
  return String(value || '').slice(0, 10);
}

export function plural(count, word) {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}
