// THE UPSIDE-DOWN GALLERY — campaign data.
// 36 paintings, 468 named lies. Counts are real: autotest sums them.
// 18 paintings hide 12 lies, 18 hide 14 — 18*12 + 18*14 = 468.

export const TURN_DEG = 15;

export const FORGERS = [
  { name: 'Madame Teal', ink: 'teal ink', color: '#0e7c86', skin: '#f2c49b', hair: '#123c40', style: 'bun', clue: 'teal fingerprint' },
  { name: 'Baron Crimson', ink: 'crimson ink', color: '#b3232a', skin: '#e8b08a', hair: '#4a2418', style: 'beard', clue: 'crimson fingerprint' },
  { name: 'Sister Gold', ink: 'gold ink', color: '#c9920e', skin: '#8a5a3b', hair: '#1c1408', style: 'halo', clue: 'gold fingerprint' },
  { name: 'Professor Violet', ink: 'violet ink', color: '#6b3fa0', skin: '#f6d7b8', hair: '#d8d3c8', style: 'monocle', clue: 'violet fingerprint' },
];

// Each theme is a coherent painted place: layered backdrop kind, warm
// palette, and a pool of LARGE themed props (label + shape kind). No
// random icon soup — every prop belongs to its place.
export const THEMES = [
  { id: 'bakery', place: 'Dawn Bakery', kind: 'interior', sky: ['#f7d9a8', '#e8906a'], wall: '#f3e2c2', floor: '#9a5a34', accent: '#b3232a',
    props: [['crimson kettle','kettle'],['striped awning','awning'],['round loaf','loaf'],['brass scale','scale'],['jam jar','jar'],['wooden stool','stool'],['hanging lamp','lamp'],['wheat sheaf','wheat'],['blue teapot','teapot'],['cake stand','cake'],['rolling pin','pin'],['flour sack','sack'],['window cat','cat'],['copper pan','pan'],['menu board','board'],['croissant basket','basket'],['wall clock','clock'],['checkered curtain','curtain']] },
  { id: 'harbour', place: 'Harbour of Bells', kind: 'harbour', sky: ['#bfe3ea', '#f7d9a8'], wall: '#7fb3b0', floor: '#2e6f79', accent: '#b3232a',
    props: [['red lighthouse','lighthouse'],['brass bell','bell'],['fishing boat','boat'],['striped sail','sail'],['seagull','gull'],['rope coil','coil'],['wooden barrel','barrel'],['anchor','anchor'],['harbour lantern','lantern'],['crate of oranges','crate'],['buoy','buoy'],['tide flag','flag'],['lobster pot','pot'],['stone pier','pier'],['signal lamp','lamp'],['net of fish','net'],['captain hat','hat'],['brass telescope','telescope']] },
  { id: 'observatory', place: 'Night Observatory', kind: 'night', sky: ['#1d2a52', '#4a3a72'], wall: '#2c3a66', floor: '#57406e', accent: '#e8b13a',
    props: [['brass telescope','telescope'],['crescent moon','moon'],['gold star chart','chart'],['copper dome','dome'],['hanging planet','planet'],['candle lantern','lantern'],['stack of atlases','books'],['armillary sphere','sphere'],['comet','comet'],['wooden ladder','ladder'],['ink bottle','bottle'],['quill stand','quill'],['round window','window'],['velvet chair','chair'],['hourglass','hourglass'],['brass key','key'],['owl','owl'],['rolled map','scroll']] },
  { id: 'reef', place: 'Sunken Reef', kind: 'reef', sky: ['#7fd4c9', '#1d6f79'], wall: '#2e8f86', floor: '#e8d9a8', accent: '#e86a4a',
    props: [['coral arch','coral'],['striped fish','fish'],['sea turtle','turtle'],['treasure chest','chest'],['pearl clam','clam'],['orange starfish','starfish'],['kelp ribbon','kelp'],['sunken anchor','anchor'],['glass bottle','bottle'],['seahorse','seahorse'],['purple anemone','anemone'],['ship wheel','wheel'],['gold coin pile','coins'],['jellyfish','jelly'],['crab','crab'],['conch shell','shell'],['diver helmet','helmet'],['bubble column','bubbles']] },
  { id: 'market', place: 'Spice Market', kind: 'market', sky: ['#f7c873', '#e86a4a'], wall: '#e8a86a', floor: '#8a4a2a', accent: '#0e7c86',
    props: [['saffron sack','sack'],['striped canopy','awning'],['copper scale','scale'],['chili garland','garland'],['brass lantern','lantern'],['pomegranate crate','crate'],['teal teapot','teapot'],['rolled carpet','carpet'],['clay amphora','amphora'],['hanging herbs','herbs'],['gold coin bowl','bowl'],['wooden cart','cart'],['parasol','parasol'],['spice pyramid','pyramid'],['cat on cushion','cat'],['painted sign','board'],['water jug','jug'],['bead curtain','curtain']] },
  { id: 'glasshouse', place: 'Glasshouse Rain', kind: 'glass', sky: ['#cfe8d8', '#7fb38a'], wall: '#a8cbb0', floor: '#4a6e4a', accent: '#e86a8a',
    props: [['monstera leaf','leaf'],['glass dome','dome'],['watering can','can'],['orchid pot','orchid'],['hanging fern','fern'],['stone fountain','fountain'],['butterfly','butterfly'],['terracotta pots','pots'],['bamboo screen','screen'],['rain barrel','barrel'],['garden bench','bench'],['sunflower','sunflower'],['snail','snail'],['copper mister','mister'],['vine arch','arch'],['birdcage','cage'],['mushroom cluster','mushrooms'],['stepping stones','stones']] },
  { id: 'carnival', place: 'Carnival Midway', kind: 'carnival', sky: ['#f2a65a', '#7a3a6e'], wall: '#8a4a72', floor: '#5a2e4a', accent: '#e8b13a',
    props: [['ferris wheel','ferris'],['striped tent','tent'],['carousel horse','horse'],['string lights','lights'],['popcorn cart','cart'],['balloon bunch','balloons'],['ticket booth','booth'],['strongman bell','bell'],['cotton candy','candy'],['painted banner','banner'],['wooden duck','duck'],['ring toss peg','peg'],['clown hat','hat'],['brass trumpet','trumpet'],['prize teddy','teddy'],['mirror maze sign','board'],['cannon','cannon'],['star lantern','lantern']] },
  { id: 'ballroom', place: 'Mirror Ballroom', kind: 'ballroom', sky: ['#f3e2c2', '#c9920e'], wall: '#e8d3a8', floor: '#8a5a34', accent: '#6b3fa0',
    props: [['crystal chandelier','chandelier'],['grand piano','piano'],['velvet curtain','curtain'],['gilded mirror','mirror'],['cello','cello'],['candelabra','candelabra'],['marble column','column'],['rose vase','vase'],['dance shoe','shoe'],['sheet music stand','stand'],['golden harp','harp'],['punch bowl','bowl'],['top hat','hat'],['fan','fan'],['staircase rail','rail'],['portrait frame','portrait'],['champagne tower','tower'],['violin','violin']] },
  { id: 'library', place: 'Candle Library', kind: 'library', sky: ['#e8c898', '#8a5a34'], wall: '#a8743f', floor: '#5a3a22', accent: '#0e7c86',
    props: [['tall bookshelf','shelf'],['rolling ladder','ladder'],['globe','globe'],['candle lantern','lantern'],['leather armchair','chair'],['stack of tomes','books'],['brass key','key'],['hourglass','hourglass'],['ink bottle','bottle'],['quill stand','quill'],['arched window','window'],['owl on perch','owl'],['rolled scroll','scroll'],['magnifying glass','magnifier'],['wooden desk','desk'],['teacup','cup'],['cat on rug','cat'],['wall clock','clock']] },
  { id: 'kitchen', place: 'Farmhouse Kitchen', kind: 'interior', sky: ['#f7e3b8', '#d98a5a'], wall: '#f0deb8', floor: '#7a4a2a', accent: '#2e7d4f',
    props: [['copper kettle','kettle'],['hanging pans','pan'],['checkered curtain','curtain'],['wooden table','table'],['fruit bowl','bowl'],['bread loaf','loaf'],['jam jars','jar'],['wall clock','clock'],['herb pots','pots'],['striped rug','rug'],['milk churn','churn'],['egg basket','basket'],['cast iron stove','stove'],['teapot','teapot'],['rolling pin','pin'],['apron on hook','apron'],['window cat','cat'],['flour sack','sack']] },
  { id: 'station', place: 'Midnight Station', kind: 'station', sky: ['#2c3a5e', '#7a5a72'], wall: '#4a4a66', floor: '#3a3a4a', accent: '#e8b13a',
    props: [['steam locomotive','train'],['station clock','clock'],['brass lantern','lantern'],['leather suitcase','suitcase'],['wooden bench','bench'],['signal flag','flag'],['timetable board','board'],['hanging sign','sign'],['porters trolley','trolley'],['steam cloud','steam'],['ticket booth','booth'],['umbrella','umbrella'],['top hat','hat'],['newspaper stack','papers'],['iron column','column'],['round window','window'],['brass bell','bell'],['cat on platform','cat']] },
  { id: 'vault', place: "The Forger's Vault", kind: 'vault', sky: ['#173a3a', '#0e2a2e'], wall: '#1d4a48', floor: '#12302e', accent: '#e8b13a',
    props: [['crystal chandelier','chandelier'],['gold coin pile','coins'],['treasure chest','chest'],['brass key','key'],['wax seal stamp','seal'],['ink bottle','bottle'],['stack of canvases','canvases'],['gilded frame','portrait'],['candelabra','candelabra'],['velvet curtain','curtain'],['marble column','column'],['hourglass','hourglass'],['magnifying glass','magnifier'],['rolled scroll','scroll'],['jewel crown','crown'],['pearl necklace','necklace'],['iron safe','safe'],['fingerprint card','card']] },
];

const MOODS = ['at Dawn', 'at Noon', 'at Dusk'];
const ROMAN = ['I', 'II', 'III'];

// 36 paintings: 12 places x 3 moods, ordered so the campaign climbs
// toward the harbour (35) and the vault (36). Counts: 12/14 alternating,
// painting 35 and 36 both hide 12.
const ORDER = [
  ['bakery',0],['glasshouse',0],['market',0],['library',0],['harbour',0],['kitchen',0],
  ['carnival',0],['reef',0],['station',0],['ballroom',0],['observatory',0],['vault',0],
  ['bakery',1],['market',1],['glasshouse',1],['harbour',1],['library',1],['carnival',1],
  ['kitchen',1],['reef',1],['ballroom',1],['station',1],['observatory',1],['vault',1],
  ['bakery',2],['library',2],['market',2],['glasshouse',2],['carnival',2],['kitchen',2],
  ['reef',2],['ballroom',2],['station',2],['observatory',2],['harbour',2],['vault',2],
];

export const SCENES = ORDER.map(([themeId, mood], i) => {
  const theme = THEMES.find(t => t.id === themeId);
  return {
    index: i,
    theme,
    mood,
    name: `${theme.place} ${ROMAN[mood]}`,
    subtitle: MOODS[mood],
    lies: (i === 34 || i === 35) ? 12 : (i === 32 || i % 2 === 1 ? 14 : 12),
    // The vault twin starts crooked: the forger left it 15 degrees off,
    // so 11 finds bring it to a full 180 upside down.
    startAngle: i === 35 ? 15 : 0,
    forger: (i * 7 + 3) % 4,
  };
});

export const TOTAL_PAINTINGS = SCENES.length;
export const TOTAL_LIES = SCENES.reduce((a, s) => a + s.lies, 0);
