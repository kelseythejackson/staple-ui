// The home page's line drawings (HomeArt.astro), drawn from boxes in isometric projection. They
// hold class names, not colors: home.css draws them in the page's ink.

const COS = Math.cos(Math.PI / 6);
const SIN = 0.5;

const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** A point on the page for x (down to the right), y (down to the left), and z (up). */
const project = (x, y, z) => [320 + (x - y) * COS, 150 + (x + y) * SIN - z];

const path = (points, className, close = '') =>
  `<path class="${className}" d="M${points
    .map((point) =>
      project(...point)
        .map((n) => n.toFixed(1))
        .join(' '),
    )
    .join('L')}${close}"/>`;

/** A box whose top face is at `z`. */
function box(x, y, z, width, depth, height, className) {
  const [right, front, low] = [x + width, y + depth, z - height];
  return [
    path(
      [
        [x, front, z],
        [right, front, z],
        [right, front, low],
        [x, front, low],
      ],
      'side',
      'Z',
    ),
    path(
      [
        [right, y, z],
        [right, front, z],
        [right, front, low],
        [right, y, low],
      ],
      'side',
      'Z',
    ),
    path(
      [
        [x, y, z],
        [right, y, z],
        [right, front, z],
        [x, front, z],
      ],
      className,
      'Z',
    ),
  ].join('');
}

/** Text lying on the plane at `z`. */
function text(x, y, z, content, size, className = '') {
  const matrix = [COS, SIN, -COS, SIN, ...project(x, y, z)].map((n) => n.toFixed(3)).join(' ');
  return `<text class="${className}" transform="matrix(${matrix})" font-size="${size}">${escape(content)}</text>`;
}

const svg = (viewBox, attributes, content) =>
  `<svg class="docs-art" viewBox="${viewBox.map(Math.round).join(' ')}" ${attributes}>${content}</svg>`;

/** A row of key caps; the first is filled. */
export function keyCaps(keys) {
  let x = 0;
  let caps = '';
  keys.forEach((key, i) => {
    const width = Math.max(46, key.length * 10 + 26);
    caps += box(x, 0, 14, width, 46, 14, i === 0 ? 'solid' : 'tint');
    caps += text(x + (width - key.length * 8.6) / 2, 29, 14, key, 15, i === 0 ? 'on-solid' : '');
    x += width + 14;
  });
  const width = (x + 46) * COS;
  return svg(
    [320 - 46 * COS - 3, 133, width + 6, (x + 46) * SIN + 34],
    `style="inline-size: ${(width * 0.0515).toFixed(2)}rem" role="img" aria-label="Keys: ${escape(keys.join(', '))}"`,
    caps,
  );
}

/** <sta-select> in four layers. HomeSections.astro labels each at its right-hand corner. */
export function selectLayers() {
  const [width, depth, gap] = [300, 200, 190];
  const plate = (z) => box(0, 0, z, width, depth, 10, 'paper');

  const look = (z) =>
    plate(z) +
    text(38, 58, z, 'Shipping', 20) +
    box(38, 78, z + 8, 224, 56, 8, 'tint') +
    text(56, 113, z + 8, 'Express', 20) +
    path(
      [
        [222, 100, z + 8],
        [232, 112, z + 8],
        [242, 100, z + 8],
      ],
      'line',
    );

  const keys = (z) =>
    plate(z) +
    [
      [30, 30, 46, 'Esc'],
      [30, 120, 76, 'Home'],
      [126, 120, 46, '↓'],
      [126, 64, 46, '↑'],
      [192, 64, 78, 'Enter'],
      [192, 120, 78, 'A to Z'],
    ]
      .map(([x, y, w, key]) => {
        const pressed = key === '↓';
        return (
          box(x, y, z + 14, w, 42, 14, pressed ? 'solid' : 'tint') +
          text(x + (w - key.length * 8.4) / 2, y + 27, z + 14, key, 14, pressed ? 'on-solid' : '')
        );
      })
      .join('');

  const meaning = (z) =>
    plate(z) +
    ['Standard', 'Express, selected', 'Overnight']
      .map((option, i) => {
        const y = 28 + i * 50;
        return (
          box(70, y, z + 5, 200, 40, 5, i === 1 ? 'mid' : 'tint') +
          text(84, y + 26, z + 5, option, 16)
        );
      })
      .join('') +
    path(
      [
        [34, 48, z],
        [34, 148, z],
      ],
      'line',
    ) +
    [48, 98, 148]
      .map((y) =>
        path(
          [
            [34, y, z],
            [70, y, z],
          ],
          'line',
        ),
      )
      .join('');

  const element = (z) =>
    box(0, 0, z, width, depth, 34, 'mid') + text(40, 112, z, '<sta-select>', 32, 'code');

  const layers = [look, keys, meaning, element];
  const guides = layers.slice(1).flatMap((_, i) =>
    [
      [0, depth],
      [width, depth],
      [width, 0],
    ].map(([x, y]) =>
      path(
        [
          [x, y, -i * gap - 10],
          [x, y, -(i + 1) * gap],
        ],
        'guide',
      ),
    ),
  );
  // The lowest first, so each layer covers the one under it.
  const drawn = layers.map((layer, i) => layer(-i * gap)).reverse();
  return svg(
    [50, 40, 531, 980],
    'preserveAspectRatio="xMaxYMid" aria-hidden="true" focusable="false"',
    guides.join('') + drawn.join(''),
  );
}
