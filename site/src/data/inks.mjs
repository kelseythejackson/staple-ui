// The home page's inks (Hero.astro). One ink draws the whole page: the wordmark, the rules, the
// drawings, and the components, through Staple's own tokens. Each ink has a deep value for white
// paper and a pale one for the dark theme. Used at build time for the styles, and in the browser
// for the theme CSS that visitors copy.

/** The first is the default. */
export const inks = [
  { name: 'cobalt', label: 'Cobalt', light: '#1d36c9', dark: '#a3b1ff' },
  { name: 'pine', label: 'Pine', light: '#0b6448', dark: '#7fd0b0' },
  { name: 'plum', label: 'Plum', light: '#8a2a6d', dark: '#f0a6d8' },
  { name: 'umber', label: 'Umber', light: '#7a4a12', dark: '#e2b680' },
  { name: 'graphite', label: 'Graphite', light: '#2b2e36', dark: '#d3d6de' },
];

/** The corner radius, in px, the page starts with. */
export const defaultRadius = 2;

// Each theme's surface, and the color its hover and pressed steps move toward.
const papers = {
  light: { surface: '#ffffff', shade: '#000000' },
  dark: { surface: '#18191c', shade: '#ffffff' },
};

/** `amount` of `to` mixed into `from`; both are six-digit hex. */
function mix(from, to, amount) {
  const channel = (hex, i) => parseInt(hex.slice(i, i + 2), 16);
  return `#${[1, 3, 5]
    .map((i) => Math.round(channel(from, i) * (1 - amount) + channel(to, i) * amount))
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('')}`;
}

/** The color tokens one ink sets, as [custom property, hex] pairs. `theme`: 'light' or 'dark'. */
export function inkTokens(ink, theme) {
  const base = ink[theme];
  const { surface, shade } = papers[theme];
  const deep = mix(base, shade, 0.4);
  const tint = mix(base, surface, 0.83);
  return [
    ['--sta-color-action-bg', base],
    ['--sta-color-action-bg-hover', mix(base, shade, 0.2)],
    ['--sta-color-action-bg-pressed', deep],
    ['--sta-color-selected-bg', tint],
    ['--sta-color-selected-fg', deep],
    ['--sta-color-link', base],
    ['--sta-color-border', mix(base, surface, 0.37)],
    ['--sta-color-border-subtle', mix(base, surface, 0.69)],
    ['--sta-color-surface-raised', mix(base, surface, 0.92)],
    ['--sta-color-surface-hover', tint],
    ['--sta-focus-ring-color', base],
  ];
}

const radiusTokens = ['button', 'control', 'popup', 'panel'].map((role) => `--sta-radius-${role}`);

const rule = (selector, declarations) =>
  `${selector} {\n${declarations.map(([name, value]) => `  ${name}: ${value};`).join('\n')}\n}`;

/** The home page's own styles: every ink in both themes. `data-ink` on the root picks one. */
export function inkStyles() {
  const root = ':root[data-has-hero]';
  return [
    rule(root, [
      ['--docs-radius', `${defaultRadius}px`],
      ...radiusTokens.map((token) => [token, 'var(--docs-radius)']),
    ]),
    ...inks.flatMap((ink, i) => {
      const selector = i === 0 ? root : `${root}[data-ink='${ink.name}']`;
      return [
        rule(selector, inkTokens(ink, 'light')),
        rule(`${selector}[data-sta-theme='dark']`, inkTokens(ink, 'dark')),
      ];
    }),
  ].join('\n');
}

/** The rule a visitor copies to get the look on the page. */
export function themeCss(ink, theme, radius) {
  const selector = theme === 'dark' ? "[data-sta-theme='dark']" : ':root';
  return rule(selector, [
    ...inkTokens(ink, theme),
    ...radiusTokens.map((token) => [token, `${radius}px`]),
  ]);
}
