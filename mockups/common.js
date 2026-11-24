// Gedeelde voorbeeldvraag voor alle mock-ups.
// Regels: bolletje schuift kloksgewijs een hoek op, pijl draait 45° met de klok,
// bolletje wisselt tussen vol en leeg.
const CORNERS = [[22, 22], [58, 22], [58, 58], [22, 58]];

function fig({ dot = 0, rot = 0, filled = true } = {}, size = 90) {
  const [cx, cy] = CORNERS[dot % 4];
  return `<svg viewBox="0 0 80 80" width="${size}" height="${size}" class="fig" aria-hidden="true">
    <rect x="4" y="4" width="72" height="72" rx="2" fill="none" stroke="currentColor" stroke-width="2"/>
    <circle cx="${cx}" cy="${cy}" r="7" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.5"/>
    <g transform="rotate(${rot} 40 40)">
      <line x1="40" y1="53" x2="40" y2="27" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
      <path d="M33 34 L40 26 L47 34" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
  </svg>`;
}

function unknown(size = 90) {
  return `<svg viewBox="0 0 80 80" width="${size}" height="${size}" class="fig unknown" aria-hidden="true">
    <rect x="4" y="4" width="72" height="72" rx="2" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/>
    <text x="40" y="52" text-anchor="middle" font-size="34" font-family="sans-serif" fill="currentColor">?</text>
  </svg>`;
}

const SERIES = [0, 1, 2, 3, 4].map(i => ({ dot: i, rot: i * 45, filled: i % 2 === 0 }));
const OPTIONS = [
  { dot: 1, rot: 180, filled: false },
  { dot: 1, rot: 225, filled: false }, // juist
  { dot: 2, rot: 225, filled: false },
  { dot: 1, rot: 225, filled: true },
  { dot: 0, rot: 270, filled: false },
];
const CORRECT = 1;
const LETTERS = ['A', 'B', 'C', 'D', 'E'];
