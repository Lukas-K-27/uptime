// Everything that is not game logic: author, canvas size, colours, fonts.

export const AUTHOR = { name: 'Lukas Krüger', email: 'lukrue07@gmail.com' };

export const W = 1280;
export const H = 720;
export const HP_MAX = 5;

export const COLOR = {
  bg: '#0c1226',
  panel: '#18213d',
  panel2: '#243055',
  line: '#33416b',
  white: '#ffffff',
  soft: '#c9d3ea',
  dim: '#8d9bc0',
  yellow: '#ffd23f',
  red: '#ff5a5f',
  cyan: '#4fd8ff',
  ink: '#0d1328',
};

export const FONT = {
  text: (size, weight = 800) => `${weight} ${size}px "Inter Tight", system-ui, sans-serif`,
  pixel: (size) => `${size}px "Pixel", monospace`,
};
