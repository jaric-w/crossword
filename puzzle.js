/* THE PUZZLE. Clues are safe to edit: change the text on the right.
   The words themselves interlock, so leave GRID alone. */
const GRID = [
  'FREE#TAB###',
  'REAL#UFO###',
  'OPTIONED###',
  '####NEWYORK',
  '#TIMES#CLIO',
  'YOGI###ADDS',
  'IRON#GAMES#',
  'NERDDOM####',
  '###FORAYEAR',
  '###USE#UNDO',
  '###LED#MOST'
];

/* lights up in this order when she solves it */
const MESSAGE = ['FREE', 'NEWYORK', 'TIMES', 'GAMES', 'FORAYEAR'];
const SAY = ['FREE', 'NEW YORK', 'TIMES', 'GAMES', 'FOR A YEAR'];

const CLUES = {
  // across
  FREE: 'Costing zero dollars',
  TAB: 'One of the 47 open in your browser',
  REAL: '"___ Man" (beabadoobee song)',
  UFO: 'Saucer in the very first "South Park" episode, for short',
  OPTIONED: 'Bought the movie rights to',
  NEWYORK: 'The Big Apple (2 wds.)',
  TIMES: '___ Square, where the ball drops',
  CLIO: 'Muse of history',
  YOGI: 'Bear who steals picnic baskets',
  ADDS: 'Does some simple math',
  IRON: 'Flat ___ (hair tool)',
  GAMES: 'Wordle and Connections, for two',
  NERDDOM: 'World of proud Pokémon superfans',
  FORAYEAR: 'How long twelve months lasts (3 wds.)',
  USE: 'Put to work',
  UNDO: 'Ctrl+Z',
  LED: 'Kind of lamp that cures gel nails',
  MOST: 'More than half',
  // down
  FRO: 'To and ___',
  REP: 'One push-up, for example',
  EAT: 'What a bunny does to hay all day',
  ELI: 'Quarterback Manning',
  TUNES: 'What beabadoobee makes',
  AFEW: 'Three or so (2 wds.)',
  BODYCAM: 'Wearable recorder for an officer like Barbrady',
  ONE: 'District ___, home of Glimmer and Marvel in "The Hunger Games"',
  OLDE: 'Ye ___ Candy Shoppe',
  RIDS: 'Frees (of)',
  KOS: 'Wins in a Pokémon battle, for short',
  TORE: 'Ripped open, like a Sonny Angel blind box',
  IGOR: "Mad scientist's helper, or a Tyler, the Creator album",
  MINDFUL: 'Fully present in the moment',
  YIN: "Yang's other half",
  GORED: 'Poked with a horn',
  AMA: 'Reddit Q&A, for short',
  DOSE: 'Amount of medicine',
  YUM: '"Delicious!"',
  ENO: 'Ambient music pioneer Brian',
  ADS: 'They interrupt YouTube videos',
  ROT: 'Brain ___ (result of too much TikTok)'
};
