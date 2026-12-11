export const DEFAULT_ACCENT = '#38AFCD';
export const DEFAULT_BACKGROUND = '#A9AFB6';

export function normalizeColor(value) {
  if (typeof value !== 'string') return null;
  const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim());
  if (!match) return null;
  const hex = match[1].length === 3 ? [...match[1]].map((digit) => digit + digit).join('') : match[1];
  return `#${hex.toUpperCase()}`;
}

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const rgb = (hex) => hex.slice(1).match(/../g).map((part) => parseInt(part, 16));
const hex = (channels) => `#${channels.map((value) => Math.round(clamp(value, 0, 255)).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
const mix = (color, target, amount) => hex(rgb(color).map((value, index) => value * (1 - amount) + rgb(target)[index] * amount));

function luminance(color) {
  return rgb(color).map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }).reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
}

function contrast(a, b) {
  const left = luminance(a);
  const right = luminance(b);
  return (Math.max(left, right) + 0.05) / (Math.min(left, right) + 0.05);
}

function ink(color) {
  if (contrast(color, '#17233B') >= 4.5) return '#17233B';
  if (contrast(color, '#FFFFFF') >= 4.5) return '#FFFFFF';
  return '#000000';
}

/** CSS variables derived without changing the document or the saved profile. */
export function themeVars(color) {
  const accent = normalizeColor(color) || DEFAULT_ACCENT;
  let deep = accent;
  for (let amount = 0.01; contrast(deep, '#F8FAFC') < 4.5; amount += 0.01) {
    deep = mix(accent, '#000000', Math.min(amount, 1));
  }
  const hover = mix(accent, '#000000', 0.1);
  return {
    '--accent': accent,
    '--accent-ink': ink(accent),
    '--accent-deep': deep,
    '--accent-hover': hover,
    '--accent-hover-ink': ink(hover),
    '--accent-soft': mix(accent, '#FFFFFF', 0.85),
    '--accent-line': mix(accent, '#FFFFFF', 0.65),
    '--green': deep,
  };
}

/** Normalized wheel: red at the top, clockwise hue, radius as saturation. */
export function colorFromWheel(x, y, value = 1) {
  const horizontal = Number.isFinite(x) ? x : 0;
  const vertical = Number.isFinite(y) ? y : 0;
  const brightness = clamp(Number.isFinite(value) ? value : 1);
  const saturation = clamp(Math.hypot(horizontal, vertical));
  const hue = ((Math.atan2(horizontal, -vertical) / (2 * Math.PI)) + 1) % 1;
  const sector = hue * 6;
  const chroma = brightness * saturation;
  const second = chroma * (1 - Math.abs(sector % 2 - 1));
  const offset = brightness - chroma;
  const parts = [
    [chroma, second, 0], [second, chroma, 0], [0, chroma, second],
    [0, second, chroma], [second, 0, chroma], [chroma, 0, second],
  ][Math.floor(sector) % 6];
  return hex(parts.map((channel) => (channel + offset) * 255));
}

/** Inverse HSV coordinates, retaining brightness for dark profile colors. */
export function wheelFromColor(color) {
  const [red, green, blue] = rgb(normalizeColor(color) || DEFAULT_ACCENT).map((channel) => channel / 255);
  const value = Math.max(red, green, blue);
  const delta = value - Math.min(red, green, blue);
  const saturation = value === 0 ? 0 : delta / value;
  let hue = 0;
  if (delta !== 0) {
    if (value === red) hue = ((green - blue) / delta) % 6;
    else if (value === green) hue = (blue - red) / delta + 2;
    else hue = (red - green) / delta + 4;
    hue = (hue + 6) % 6;
  }
  const angle = hue / 6 * 2 * Math.PI;
  return { x: Math.sin(angle) * saturation, y: -Math.cos(angle) * saturation, value };
}
