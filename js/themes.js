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
  blockedLabel: 'Angriffe abgewehrt',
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
  blockedLabel: 'Störungen abgewehrt',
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

const stromnetz = {
  ...technik,
  title: 'Halte das Netz stabil',
  system: 'UMSPANNWERK',
  bad: ['KURZSCHLUSS', 'ERDSCHLUSS', 'ÜBERSPANNUNG', 'ÜBERLAST', 'KABELFEHLER'],
  good: ['WINDSTROM', 'SOLARSTROM', '50 Hz', '20 kV', '110 kV'],
  win: 'Netz stabil',
  lose: 'Stromausfall',
};

const verwaltung = {
  ...it,
  title: 'Halte die Verwaltung erreichbar',
  system: 'FACHVERFAHREN',
  scene: 'town',
  bad: ['PHISHING', 'SCHADSOFTWARE', 'BRUTE FORCE', 'DATENABFLUSS', 'PORTSCAN'],
  good: ['KFZ-ZULASSUNG', 'TERMIN', 'BAUANTRAG', 'ONLINE-ANTRAG', 'DATENSICHERUNG'],
  wave: 'SPRECHTAG',
  boss: 'RANSOMWARE',
  bossType: 'lock',
  win: 'Verwaltung läuft',
  lose: 'System gesperrt',
};

const telefonnetz = {
  ...it,
  title: 'Halte die Leitung offen',
  system: 'NETZKNOTEN',
  systemIcon: 'antenna',
  scene: 'network',
  bad: ['KABELBRUCH', 'ÜBERLASTUNG', 'DDOS', 'STROMAUSFALL', 'SPAM-ANRUF'],
  good: ['ANRUF', 'NOTRUF 112', 'GLASFASER', 'VIDEOANRUF', '5G'],
  badIcon: 'bolt',
  wave: 'FEIERABEND',
  boss: 'BAGGER',
  bossType: 'digger',
  win: 'Leitung steht',
  lose: 'Kein Netz',
  blockedLabel: 'Störungen abgewehrt',
};

export const THEMES = { it, technik, buero, stromnetz, verwaltung, telefonnetz };
