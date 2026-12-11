import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_ACCENT, DEFAULT_BACKGROUND, normalizeColor, themeVars, colorFromWheel, wheelFromColor } from '../src/theme.js';

const channels = (hex) => hex.slice(1).match(/../g).map((part) => parseInt(part, 16));
const luminance = (hex) => channels(hex).map((channel) => {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}).reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
const contrast = (a, b) => (Math.max(luminance(a), luminance(b)) + 0.05) / (Math.min(luminance(a), luminance(b)) + 0.05);

test('defaults preserve the supplied river blue and background swatches', () => {
  assert.equal(DEFAULT_ACCENT, '#38AFCD');
  assert.equal(DEFAULT_BACKGROUND, '#A9AFB6');
});

test('normalizes full and short red and green hex colors, rejecting invalid input', () => {
  assert.equal(normalizeColor(' #ff0000 '), '#FF0000');
  assert.equal(normalizeColor('#0f0'), '#00FF00');
  assert.equal(normalizeColor('38afcd'), '#38AFCD');
  for (const value of ['', '#00000000', '#12345', '#GGFF00', 'red', null, 0, {}]) assert.equal(normalizeColor(value), null);
});

test('theme colors retain the chosen accent and provide accessible foregrounds', () => {
  for (const color of ['#000000', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#777777', '#38AFCD']) {
    const vars = themeVars(color);
    assert.equal(vars['--accent'], color);
    assert.ok(contrast(color, vars['--accent-ink']) >= 4.5, `${color} accent foreground`);
    assert.ok(contrast(vars['--accent-hover'], vars['--accent-hover-ink']) >= 4.5, `${color} hover foreground`);
    assert.ok(contrast(vars['--accent-deep'], '#F8FAFC') >= 4.5, `${color} deep accent on surface`);
    assert.equal(vars['--green'], vars['--accent-deep']);
    for (const value of Object.values(vars)) assert.match(value, /^#[0-9A-F]{6}$/);
  }
  assert.equal(themeVars('invalid')['--accent'], DEFAULT_ACCENT);
});

test('wheel starts at red at twelve oclock and proceeds clockwise through major hues', () => {
  assert.equal(colorFromWheel(0, -1), '#FF0000');
  assert.equal(colorFromWheel(Math.sqrt(3) / 2, 0.5), '#00FF00');
  assert.equal(colorFromWheel(-Math.sqrt(3) / 2, 0.5), '#0000FF');
  assert.equal(colorFromWheel(0, 0), '#FFFFFF');
  assert.equal(colorFromWheel(0, 0, 0.5), '#808080');
  assert.equal(colorFromWheel(0, -2), '#FF0000');
  assert.equal(colorFromWheel(0, -1, 0), '#000000');
  assert.equal(colorFromWheel(0, -1, 2), '#FF0000');
});

test('wheel positions round trip the complete color including brightness', () => {
  for (const color of ['#38AFCD', '#FF0000', '#00FF00', '#0000FF', '#FF00FF', '#997733', '#171B24', '#FFFFFF', '#808080', '#000000']) {
    const { x, y, value } = wheelFromColor(color);
    assert.ok(Math.hypot(x, y) <= 1.0000001);
    assert.ok(value >= 0 && value <= 1);
    assert.equal(colorFromWheel(x, y, value), color);
  }
});
