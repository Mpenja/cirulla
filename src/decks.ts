export interface Deck { id: string; name: string; where: string; french: boolean; aspect: number; back: string; credit: string; links: [string, string][] }
export const DECKS: Deck[] = [
  { id: 'genovesi', name: 'Genovesi', where: 'Liguria', french: true, aspect: 310 / 460, back: 'lanterna', credit: 'Drawn by Abjiklam for the "Chkobba" set on Wikimedia Commons: court cards CC BY-SA 4.0, number cards CC0. Copied from the DuoArcade project. Edges trimmed and an emblem removed from the ace of diamonds.', links: [['Original cards', 'https://commons.wikimedia.org/wiki/Category:Chkobba'], ['DuoArcade', 'https://github.com/lajmiyoussef78-star/DuoArcade']] },
  { id: 'piemontesi', name: 'Piemontesi', where: 'Piedmont', french: true, aspect: 270 / 414, back: 'nodi', credit: 'Court cards and wreathed aces from a 1970s Modiano pack pictured by Simon Wintle at The World of Playing Cards (wopc.co.uk). The other cards were assembled for this game from that pack\'s own suit marks.', links: [['The World of Playing Cards', 'https://www.wopc.co.uk/italy/piedmont-pattern']] },
  { id: 'milanesi', name: 'Milanesi', where: 'Lombardy', french: true, aspect: 256 / 416, back: 'duomo', credit: 'Photo by Goemon, Wikimedia Commons, public domain. Sharpened and cut into cards by the briscola-godot project (mvisosky), so fine details may differ from the printed cards.', links: [['Original photo', 'https://commons.wikimedia.org/wiki/File:Cards_Milan.jpg'], ['briscola-godot', 'https://github.com/mvisosky/briscola-godot']] },
  { id: 'toscane', name: 'Toscane', where: 'Tuscany', french: true, aspect: 98 / 150, back: 'giglio', credit: 'From the android-scoponememo project (fiskio). The source of the scan is not stated.', links: [['android-scoponememo', 'https://github.com/fiskio/android-scoponememo']] },
  { id: 'trevisane', name: 'Trevisane', where: 'Veneto and Friuli', french: false, aspect: 137 / 297, back: 'trafori', credit: 'From the scopone project (EnricoPicci). The source of the scan is not stated.', links: [['scopone', 'https://github.com/EnricoPicci/scopone']] },
  { id: 'triestine', name: 'Triestine', where: 'Trieste', french: false, aspect: 248 / 460, back: 'alabarda', credit: 'From the briscola project (aflorj). The source of the scan is not stated.', links: [['briscola', 'https://github.com/aflorj/briscola']] },
  { id: 'trentine', name: 'Trentine', where: 'Trentino', french: false, aspect: 256 / 416, back: 'dolomiti', credit: 'By Countakeshi, Wikimedia Commons, CC BY-SA 4.0. Cut and sharpened by the briscola-godot project (mvisosky).', links: [['Original scan', 'https://commons.wikimedia.org/wiki/File:Trentine_pattern.png'], ['briscola-godot', 'https://github.com/mvisosky/briscola-godot']] },
  { id: 'bresciane', name: 'Bresciane', where: 'Brescia', french: false, aspect: 221 / 460, back: 'camuni', credit: 'Scan of a Dal Negro pack from the Italian-decks collection (mhamilt), GPL-3.0.', links: [['Italian-decks', 'https://github.com/mhamilt/Italian-decks']] },
  { id: 'bergamasche', name: 'Bergamasche', where: 'Bergamo', french: false, aspect: 250 / 460, back: 'arlecchino', credit: 'Masenghini pack scanned by Luigi Chiesa, Wikimedia Commons, marked public domain. Cut into cards by the Scopa project (Marco Scarpetta, Oliver Merkel).', links: [['Original scan', 'https://commons.wikimedia.org/wiki/File:Carte_bergamasche.jpg'], ['Scopa', 'https://github.com/OMerkel/Scopa']] },
  { id: 'piacentine', name: 'Piacentine', where: 'Emilia and central Italy', french: false, aspect: 240 / 396, back: 'rosone', credit: 'Scan by Florixc, Wikimedia Commons, public domain. Cut into cards by the MLTavolo project.', links: [['Original scan', 'https://commons.wikimedia.org/wiki/File:Carte_piacentine_al_completo.jpg'], ['MLTavolo', 'https://github.com/marco90-cyber/mltavolo']] },
  { id: 'romagnole', name: 'Romagnole', where: 'Romagna', french: false, aspect: 141 / 232, back: 'ruggine', credit: 'A Modiano pack, from the scopa-ai project (vlvovch).', links: [['scopa-ai', 'https://github.com/vlvovch/scopa-ai']] },
  { id: 'napoletane', name: 'Napoletane', where: 'Naples and the south', french: false, aspect: 240 / 396, back: 'vesuvio', credit: 'Scan by Florixc, Wikimedia Commons, public domain. Cut into cards by the MLTavolo project.', links: [['Original scan', 'https://commons.wikimedia.org/wiki/File:Carte_napoletane_al_completo.jpg'], ['MLTavolo', 'https://github.com/marco90-cyber/mltavolo']] },
  { id: 'siciliane', name: 'Siciliane', where: 'Sicily', french: false, aspect: 240 / 388, back: 'carretto', credit: 'Scans by Matsoftware, Wikimedia Commons, CC BY-SA 3.0. Cut into cards by the bestia-carrapipana project, resized by MLTavolo.', links: [['Original scans', 'https://commons.wikimedia.org/wiki/File:Carte_da_gioco_siciliane_-_coppe.jpg'], ['bestia-carrapipana', 'https://github.com/fragreco04/bestia-carrapipana'], ['MLTavolo', 'https://github.com/marco90-cyber/mltavolo']] },
  { id: 'sarde', name: 'Sarde', where: 'Sardinia', french: false, aspect: 256 / 416, back: 'tappeto', credit: 'By GattoFigaro, Wikimedia Commons, CC BY-SA 4.0. Cut and sharpened by the briscola-godot project (mvisosky).', links: [['Original scan', 'https://commons.wikimedia.org/wiki/File:Carte_sarde.jpg'], ['briscola-godot', 'https://github.com/mvisosky/briscola-godot']] },
];
export const deckById = (id: string) => DECKS.find(d => d.id === id) ?? DECKS[0]!;
export const cardUrl = (deck: string, id: string) => `${import.meta.env.BASE_URL}decks/${deck}/${id}.webp`;
export function cardName(d: Deck, id: string): string {
  const suits = d.french ? { d: 'diamonds', c: 'hearts', s: 'spades', b: 'clubs' } : { d: 'coins', c: 'cups', s: 'swords', b: 'batons' };
  const r = ['', 'Ace', '2', '3', '4', '5', '6', '7', 'Jack', d.french ? 'Queen' : 'Knight', 'King'][Number(id.slice(1))];
  return `${r} of ${suits[id[0] as 'd']}`;
}

/** Card backs, all drawn for this game. Every deck has one from its own region; the others are Genoese extras. */
export const BACKS: { id: string; name: string; note: string }[] = [
  { id: 'lanterna', name: 'Lanterna', note: "Genoa's lighthouse" }, { id: 'laggioni', name: 'Laggioni', note: 'Genoese painted tiles' },
  { id: 'risseu', name: 'Risseu', note: 'Ligurian pebble mosaic' }, { id: 'velluto', name: 'Velluto', note: 'Genoese velvet' },
  { id: 'croce', name: 'Croce', note: 'Cross of St George' }, { id: 'basilico', name: 'Basilico', note: 'Basil, for pesto' },
  { id: 'nodi', name: 'Nodi', note: 'Savoy knots, Piedmont' }, { id: 'duomo', name: 'Duomo', note: 'Milan cathedral' }, { id: 'giglio', name: 'Giglio', note: 'Florentine lily' },
  { id: 'trafori', name: 'Trafori', note: 'Venetian Gothic windows' }, { id: 'alabarda', name: 'Alabarda', note: 'Trieste and its wind' }, { id: 'dolomiti', name: 'Dolomiti', note: 'Peaks and edelweiss' },
  { id: 'camuni', name: 'Camuni', note: 'Val Camonica carvings' }, { id: 'arlecchino', name: 'Arlecchino', note: 'Harlequin, from Bergamo' }, { id: 'rosone', name: 'Rosone', note: 'Piacenza rose window' },
  { id: 'ruggine', name: 'Ruggine', note: 'Romagna rust prints' }, { id: 'vesuvio', name: 'Vesuvio', note: 'The bay of Naples' }, { id: 'carretto', name: 'Carretto', note: 'Sicilian cart wheel' }, { id: 'tappeto', name: 'Tappeto', note: 'Sardinian weaving' },
];
export const backUrl = (id: string) => `${import.meta.env.BASE_URL}backs/${id}.webp`;
/** 'match' means the back that belongs to the deck in play. */
export const backFor = (choice: string, deck: string) => (BACKS.some(b => b.id === choice) ? choice : deckById(deck).back);
