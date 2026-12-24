export interface Deck { id: string; name: string; where: string; french: boolean; aspect: number; back: string; credit: string }
export const DECKS: Deck[] = [
  { id: 'genovesi', name: 'Genovesi', where: 'Liguria', french: true, aspect: 310 / 460, back: '#8e2b2b', credit: 'Drawn by Abjiklam for the "Chkobba" set on Wikimedia Commons: court cards CC BY-SA 4.0, number cards CC0. Copied from the DuoArcade project. Edges trimmed and an emblem removed from the ace of diamonds.' },
  { id: 'piemontesi', name: 'Piemontesi', where: 'Piedmont', french: true, aspect: 270 / 414, back: '#22314f', credit: 'Court cards and wreathed aces from a 1970s Modiano pack pictured by Simon Wintle at The World of Playing Cards (wopc.co.uk). The other cards were assembled for this game from that pack\'s own suit marks.' },
  { id: 'milanesi', name: 'Milanesi', where: 'Lombardy', french: true, aspect: 256 / 416, back: '#22314f', credit: 'Photo by Goemon, Wikimedia Commons, public domain. Sharpened and cut into cards by the briscola-godot project (mvisosky), so fine details may differ from the printed cards.' },
  { id: 'toscane', name: 'Toscane', where: 'Tuscany', french: true, aspect: 98 / 150, back: '#6b3a1e', credit: 'From the android-scoponememo project (fiskio). The source of the scan is not stated.' },
  { id: 'trevisane', name: 'Trevisane', where: 'Veneto and Friuli', french: false, aspect: 137 / 297, back: '#1d4d7a', credit: 'From the scopone project (EnricoPicci). The source of the scan is not stated.' },
  { id: 'triestine', name: 'Triestine', where: 'Trieste', french: false, aspect: 248 / 460, back: '#1f6a7a', credit: 'From the briscola project (aflorj). The source of the scan is not stated.' },
  { id: 'trentine', name: 'Trentine', where: 'Trentino', french: false, aspect: 256 / 416, back: '#8e2b2b', credit: 'By Countakeshi, Wikimedia Commons, CC BY-SA 4.0. Cut and sharpened by the briscola-godot project (mvisosky).' },
  { id: 'bresciane', name: 'Bresciane', where: 'Brescia', french: false, aspect: 221 / 460, back: '#1d4d7a', credit: 'Scan of a Dal Negro pack from the Italian-decks collection (mhamilt), GPL-3.0.' },
  { id: 'bergamasche', name: 'Bergamasche', where: 'Bergamo', french: false, aspect: 250 / 460, back: '#8e2b2b', credit: 'Masenghini pack scanned by Luigi Chiesa, Wikimedia Commons, marked public domain. Cut into cards by the Scopa project (Marco Scarpetta, Oliver Merkel).' },
  { id: 'piacentine', name: 'Piacentine', where: 'Emilia and central Italy', french: false, aspect: 240 / 396, back: '#22314f', credit: 'Scan by Florixc, Wikimedia Commons, public domain. Cut into cards by the MLTavolo project.' },
  { id: 'romagnole', name: 'Romagnole', where: 'Romagna', french: false, aspect: 141 / 232, back: '#6b3a1e', credit: 'A Modiano pack, from the scopa-ai project (vlvovch).' },
  { id: 'napoletane', name: 'Napoletane', where: 'Naples and the south', french: false, aspect: 240 / 396, back: '#1d4d7a', credit: 'Scan by Florixc, Wikimedia Commons, public domain. Cut into cards by the MLTavolo project.' },
  { id: 'siciliane', name: 'Siciliane', where: 'Sicily', french: false, aspect: 240 / 388, back: '#8e2b2b', credit: 'Scans by Matsoftware, Wikimedia Commons, CC BY-SA 3.0. Cut into cards by the bestia-carrapipana project, resized by MLTavolo.' },
  { id: 'sarde', name: 'Sarde', where: 'Sardinia', french: false, aspect: 256 / 416, back: '#6b3a1e', credit: 'By GattoFigaro, Wikimedia Commons, CC BY-SA 4.0. Cut and sharpened by the briscola-godot project (mvisosky).' },
];
export const deckById = (id: string) => DECKS.find(d => d.id === id) ?? DECKS[0]!;
export const cardUrl = (deck: string, id: string) => `${import.meta.env.BASE_URL}decks/${deck}/${id}.webp`;
export function cardName(d: Deck, id: string): string {
  const suits = d.french ? { d: 'diamonds', c: 'hearts', s: 'spades', b: 'clubs' } : { d: 'coins', c: 'cups', s: 'swords', b: 'batons' };
  const r = ['', 'Ace', '2', '3', '4', '5', '6', '7', 'Jack', d.french ? 'Queen' : 'Knight', 'King'][Number(id.slice(1))];
  return `${r} of ${suits[id[0] as 'd']}`;
}
