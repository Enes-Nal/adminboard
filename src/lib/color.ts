export const accentPastelPalette = ['#d98eb3', '#dfab7b', '#d7c16f', '#8bc7af', '#8db6e8', '#b29be8'];

function parseHexColor(hex: string) {
  const value = hex.replace('#', '').trim();
  const normalized = value.length === 3
    ? value.split('').map((channel) => channel + channel).join('')
    : value;

  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
    return null;
  }

  return {
    r: Number.parseInt(normalized.slice(0, 2), 16),
    g: Number.parseInt(normalized.slice(2, 4), 16),
    b: Number.parseInt(normalized.slice(4, 6), 16),
  };
}

function toLinear(channel: number) {
  const normalized = channel / 255;
  return normalized <= 0.03928
    ? normalized / 12.92
    : ((normalized + 0.055) / 1.055) ** 2.4;
}

export function getContrastTextColor(backgroundColor: string) {
  const rgb = parseHexColor(backgroundColor);

  if (!rgb) {
    return '#1f2937';
  }

  const luminance = 0.2126 * toLinear(rgb.r) + 0.7152 * toLinear(rgb.g) + 0.0722 * toLinear(rgb.b);
  return luminance > 0.52 ? '#1f2937' : '#ffffff';
}
