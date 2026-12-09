// One game, several themes. A mission picks a theme and may override any field.

const it = {
  title: 'Halte den Server am Leben',
  system: 'SERVER',
  systemIcon: 'server',
  scene: 'servers',
  bad: ['SQL-INJECTION', 'BRUTE FORCE', 'MALWARE', 'PORTSCAN', 'PHISHING', 'DDOS'],
  good: ['LOGIN', 'GET /start', 'UPDATE', 'BACKUP', 'KUNDE'],
  badIcon: 'bug',
  wave: 'MONTAGMORGEN',
  boss: 'BOTNET',
  bossType: 'virus',
  win: 'Server gerettet',
  lose: 'Server down',
};

const technik = {
  ...it,
  title: 'Halte die Anlage am Laufen',
  system: 'ANLAGE',
  systemIcon: 'pylon',
  scene: 'grid',
  bad: ['ÜBERSPANNUNG', 'KURZSCHLUSS', 'ERDSCHLUSS', 'ÜBERHITZUNG', 'BLITZEINSCHLAG'],
  good: ['230 V', '400 V', 'MESSWERT OK', 'SIGNAL', 'NORMALBETRIEB'],
  badIcon: 'bolt',
  wave: 'FRÜHSCHICHT',
  boss: 'GEWITTER',
  bossType: 'storm',
  win: 'Anlage gerettet',
  lose: 'Stillstand',
};

const buero = {
  ...it,
  title: 'Halte das Büro am Laufen',
  system: 'BÜRO',
  systemIcon: 'building',
  scene: 'city',
  bad: ['SPAM', 'PHISHING', 'FAKE-RECHNUNG', 'VIRUS IM ANHANG', 'BETRUG'],
  good: ['BESTELLUNG', 'RECHNUNG', 'LIEFERUNG', 'ANFRAGE', 'TERMIN'],
  badIcon: 'warn',
  wave: 'MONTAG',
  boss: 'SPAMWELLE',
  bossType: 'spam',
  win: 'Büro läuft',
  lose: 'Chaos im Büro',
};

export const THEMES = { it, technik, buero };
