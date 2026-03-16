import { format, formatDistanceToNowStrict, isPast, parseISO } from 'date-fns';

export function formatDate(value: string | null | undefined, fallback = 'No date') {
  if (!value) {
    return fallback;
  }

  try {
    return format(parseISO(value), 'MMM d, yyyy');
  } catch {
    return fallback;
  }
}

export function formatRelativeTime(value: string | null | undefined) {
  if (!value) {
    return 'Just now';
  }

  try {
    return formatDistanceToNowStrict(parseISO(value), { addSuffix: true });
  } catch {
    return 'Just now';
  }
}

export function formatBytes(size: number) {
  if (size === 0) {
    return '0 B';
  }

  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(Math.floor(Math.log(size) / Math.log(1024)), units.length - 1);
  const value = size / 1024 ** index;
  return `${value >= 10 || index === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[index]}`;
}

export function isOverdue(value: string | null | undefined) {
  if (!value) {
    return false;
  }

  try {
    return isPast(parseISO(value));
  } catch {
    return false;
  }
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}
