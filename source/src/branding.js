// Branding tab: the Khushbu ben VK5 brand kit and where it goes on the dome.
// Everything marked TBD is a placeholder waiting for the real branding input. Replace the value and rebuild.
export const TBD = 'To be provided';

export const BRANDING = {
  name: 'Khushbu ben VK5',
  status: 'Placeholders: waiting for the branding input',
  identity: [
    ['Brand name / wordmark', TBD],
    ['Tagline', TBD],
    ['Presented by / credit line', TBD],
    ['Languages', 'Hindi, English and Kannada (your note for every design)'],
  ],
  logo: {
    src: '',            // put the logo file next to index.html (e.g. 'brand-logo.png') and name it here
    rows: [
      ['Primary logo', TBD],
      ['On dark backgrounds (reverse)', TBD],
      ['Smallest size and clear space', TBD],
      ['File formats for print', TBD + ' (vector: AI, PDF or SVG)'],
    ],
  },
  // colours now used in the model, to be swapped for the brand colours
  colours: [
    { name: 'Primary', hex: '#1d1b4b', note: 'Now: deep indigo of the model' },
    { name: 'Accent', hex: '#e8891a', note: 'Now: saffron of the model' },
    { name: 'Highlight', hex: '#f0c15a', note: 'Now: gold of the model' },
    { name: 'Background', hex: '#f7f1e3', note: 'Now: ivory of the model' },
  ],
  type: [
    ['Headings', TBD + ' (the model uses Marcellus now)'],
    ['Body text', TBD + ' (the model uses IBM Plex Sans now)'],
    ['Hindi (Devanagari)', TBD],
    ['Kannada', TBD],
  ],
  // where the brand shows up on the dome; `show` opens it on the model (a wall id or an area name)
  placements: [
    { spot: 'Entry arch', where: 'Across the 50 ft Main Entry', size: '50 ft span', show: { area: 'Main Entry' } },
    { spot: 'Entry approach frames', where: 'Both sides of the 80 ft approach', size: '10 × 10 ft frames', show: { wall: 'W5' } },
    { spot: 'Entry partition, both faces', where: 'Down the middle of the approach', size: '80 ft × 10 ft', show: { wall: 'W13' } },
    { spot: 'VK banner and selfie booth', where: 'Inside the Main Entry', size: '37′6″ × 12 ft', show: { wall: 'W6' } },
    { spot: 'Registration counters', where: 'Six counter fronts and the back wall', size: TBD, show: { area: 'Registration' } },
    { spot: 'Introduction LED wall', where: '12 ft LED wall facing the way in, and the stage front', size: '12 ft screen', show: { area: 'Introduction' } },
    { spot: 'Hall stage LED wall', where: 'Main Sabha Khand stage', size: '36 × 12 ft', show: { area: 'Stage' } },
    { spot: 'VIP Lounge walls', where: 'First wall and the walls round the TV', size: TBD, show: { wall: 'W8' } },
    { spot: 'GG Khand banner', where: 'Outside the GG Khand, on the 11 ft corridor', size: '44 ft', show: { wall: 'W10' } },
    { spot: 'Media byte backdrops', where: 'Media Lounge, seven boxes', size: '5 × 7 ft each', show: { wall: 'W11' } },
    { spot: 'Branding walls on the drawing', where: 'Store Room wall on the 10 ft corridor, and inside the GG Khand', size: TBD, show: { wall: 'B1' } },
    { spot: 'Exit corridor', where: 'Credit or thank-you panel near the way out', size: TBD, show: { wall: 'W1' } },
  ],
  needed: [
    'Logo files (vector), with a version for dark backgrounds',
    'Brand colours (hex or Pantone)',
    'Fonts for English, Hindi and Kannada',
    'Tagline and credit line in all three languages',
    'Which of the spots above carry the brand, and at what size',
    'Any do’s and don’ts from the brand guidelines',
  ],
};
