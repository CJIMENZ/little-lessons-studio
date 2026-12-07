// Per-episode staging for the LL03+ remakes. The spoken lines always come verbatim from
// series/scripts.json (cues, in order); this file only adds picture timing, key words and sound marks.
//   hold:  extra seconds after a line (beyond the default HOLD) where the motion needs room
//   words: beat index -> key word shown under the stage as it is spoken (first letter tinted)
//   sfx:   [beat, seconds after the spoken onset, name, gainDb]
export const LESSONS = {
  LL03: {
    title: 'Red, yellow, blue cloths', titleChars: ['R', 'Y', 'B'], titleColors: ['#C8553D', '#D9A23A', '#5B7FA6'],
    endChars: ['R', 'Y', 'B'], endColors: ['#C8553D', '#D9A23A', '#5B7FA6'],
    words: { 1: ['red', '#C8553D'], 3: ['yellow', '#D9A23A'], 5: ['blue', '#5B7FA6'], 8: ['middle', '#D9A23A'] },
    hold: { 6: 1.2, 10: 2.0 },
    sfx: [[0, 0.0, 'tick', -16], [1, 0.5, 'xylophone1', -13], [2, 0.0, 'tick', -16], [3, 0.5, 'xylophone1', -13], [4, 0.0, 'tick', -16], [5, 0.3, 'xylophone1', -13]],
  },
  LL04: {
    title: 'A butterfly visits a flower', titleChars: ['B', 'F'], titleColors: ['#9A7AA8', '#D9787A'],
    endChars: ['B', 'F'], endColors: ['#9A7AA8', '#D9787A'],
    words: { 0: ['butterfly', '#9A7AA8'], 1: ['flower', '#D9787A'], 4: ['above', '#9A7AA8'], 5: ['down', '#9A7AA8'], 6: ['petal', '#D9787A'] },
    hold: { 2: 1.0, 3: 1.6, 5: 1.0, 7: 1.6 },
    sfx: [[6, 0.6, 'tick', -18]],
  },
  LL05: {
    title: 'Circle, square, triangle', titleChars: ['C', 'S', 'T'], titleColors: ['#C8553D', '#4F8F8C', '#D9A23A'],
    endChars: ['C', 'S', 'T'], endColors: ['#C8553D', '#4F8F8C', '#D9A23A'],
    words: { 0: ['circle', '#C8553D'], 2: ['square', '#4F8F8C'], 4: ['triangle', '#D9A23A'], 8: ['corners', '#C8553D'] },
    hold: { 1: 1.2, 3: 1.4, 5: 1.2, 6: 0.6, 7: 0.4, 8: 0.8, 9: 0.6, 10: 2.4 },
    sfx: [[0, 0.0, 'tick', -16], [2, 0.0, 'tick', -16], [4, 0.0, 'tick', -16]],
  },
  LL06: {
    title: 'Two socks make a pair', titleChars: ['P', 'A', 'I', 'R'], titleColors: ['#5B7FA6', '#C8553D', '#5B7FA6', '#C8553D'],
    endChars: ['P', 'A', 'I', 'R'], endColors: ['#5B7FA6', '#C8553D', '#5B7FA6', '#C8553D'],
    words: { 0: ['blue', '#5B7FA6'], 4: ['pair', '#5B7FA6'], 5: ['red', '#C8553D'], 6: ['pair', '#C8553D'], 9: ['four', '#5B7FA6'], 10: ['pairs', '#C8553D'] },
    hold: { 3: 0.8, 9: 0.8, 10: 1.6 },
    sfx: [[0, 0.0, 'tick', -16], [1, 0.0, 'tick', -16], [5, 0.0, 'tick', -16]],
  },
  LL07: {
    title: 'Cup, bowl, spoon', titleChars: ['C', 'B', 'S'], titleColors: ['#4F8F8C', '#D9A23A', '#9A7AA8'],
    endChars: ['C', 'B', 'S'], endColors: ['#4F8F8C', '#D9A23A', '#9A7AA8'],
    words: { 0: ['cup', '#4F8F8C'], 1: ['handle', '#4F8F8C'], 2: ['bowl', '#D9A23A'], 4: ['spoon', '#9A7AA8'], 8: ['cup', '#4F8F8C'] },
    hold: { 1: 0.8, 3: 0.8, 5: 1.0, 9: 0.6, 10: 1.8 },
    sfx: [[0, 0.0, 'tick', -16], [2, 0.0, 'tick', -16], [4, 0.0, 'tick', -16]],
  },
  LL08: {
    title: 'A cloud crosses the hill', titleChars: ['C', 'H'], titleColors: ['#7F98B0', '#6E9A5A'],
    endChars: ['C', 'H'], endColors: ['#7F98B0', '#6E9A5A'],
    words: { 0: ['cloud', '#7F98B0'], 1: ['hill', '#6E9A5A'], 3: ['over', '#7F98B0'] },
    hold: { 2: 1.6, 3: 1.0, 4: 1.6, 5: 2.0, 6: 2.0 },
    sfx: [[6, 0.4, 'xylophone1', -15]],
  },
  LL09: {
    title: 'In, beside, above', titleChars: ['I', 'B', 'A'], titleColors: ['#C8553D', '#4F8F8C', '#D9A23A'],
    endChars: ['I', 'B', 'A'], endColors: ['#C8553D', '#4F8F8C', '#D9A23A'],
    words: { 1: ['in', '#C8553D'], 3: ['beside', '#C8553D'], 5: ['above', '#C8553D'], 8: ['side', '#C8553D'] },
    hold: { 2: 0.6, 4: 0.6, 6: 0.4, 7: 0.4, 8: 0.4, 9: 0.4, 10: 1.4 },
    sfx: [[2, 0.1, 'tick', -16], [6, 0.1, 'tick', -16], [7, 0.1, 'tick', -16], [8, 0.1, 'tick', -16]],
  },
  LL10: {
    title: 'A snail passes a leaf', titleChars: ['S', 'L'], titleColors: ['#B98259', '#6E9A5A'],
    endChars: ['S', 'L'], endColors: ['#B98259', '#6E9A5A'],
    words: { 0: ['snail', '#B98259'], 1: ['curl', '#B98259'], 2: ['leaf', '#6E9A5A'], 4: ['beside', '#B98259'], 5: ['past', '#B98259'] },
    hold: { 3: 1.6, 4: 0.8, 5: 1.4, 7: 1.4 },
    sfx: [[2, 0.0, 'tick', -17]],
  },
  LL11: {
    title: 'Tall and short towers', titleChars: ['T', 'S'], titleColors: ['#4F8F8C', '#C8553D'],
    endChars: ['T', 'S'], endColors: ['#4F8F8C', '#C8553D'],
    words: { 0: ['short', '#C8553D'], 1: ['tall', '#4F8F8C'], 5: ['higher', '#4F8F8C'], 7: ['left', '#4F8F8C'], 8: ['right', '#C8553D'] },
    hold: { 0: 0.6, 1: 1.2, 6: 1.6, 8: 1.4 },
    sfx: [[0, 0.0, 'tick', -17], [1, 0.0, 'tick', -17]],
  },
  LL12: {
    title: 'A line through a leaf', titleChars: ['L'], titleColors: ['#6E9A5A'],
    endChars: ['L'], endColors: ['#6E9A5A'],
    words: { 0: ['leaf', '#6E9A5A'], 1: ['stem', '#8C6A4A'], 2: ['line', '#6E9A5A'], 4: ['tip', '#6E9A5A'] },
    hold: { 2: 1.0, 3: 1.4, 4: 1.2, 5: 1.4 },
    sfx: [],
  },
  LL13: {
    title: 'Chair, table, rug', titleChars: ['C', 'T', 'R'], titleColors: ['#4F8F8C', '#D9A23A', '#C8553D'],
    endChars: ['C', 'T', 'R'], endColors: ['#4F8F8C', '#D9A23A', '#C8553D'],
    words: { 0: ['chair', '#4F8F8C'], 1: ['seat', '#4F8F8C'], 2: ['table', '#D9A23A'], 4: ['rug', '#C8553D'], 5: ['fringe', '#C8553D'], 6: ['beside', '#4F8F8C'] },
    hold: { 6: 0.6, 7: 0.6, 8: 0.6, 9: 1.6 },
    sfx: [[0, 0.0, 'tick', -17], [2, 0.0, 'tick', -17], [4, 0.0, 'tick', -17]],
  },
  LL14: {
    title: 'A raindrop makes a ring', titleChars: ['R'], titleColors: ['#5B7FA6'],
    endChars: ['R'], endColors: ['#5B7FA6'],
    words: { 0: ['puddle', '#5B7FA6'], 2: ['raindrop', '#5B7FA6'], 3: ['ring', '#5B7FA6'], 4: ['wider', '#5B7FA6'] },
    hold: { 1: 0.8, 2: 0.8, 4: 1.4, 5: 0.8, 6: 1.6 },
    sfx: [[2, 1.1, 'tick', -18]],
  },
  LL15: {
    title: 'Hat, scarf, mitten', titleChars: ['H', 'S', 'M'], titleColors: ['#5D86A5', '#AC5E50', '#63927D'],
    endChars: ['H', 'S', 'M'], endColors: ['#5D86A5', '#AC5E50', '#63927D'],
    words: { 0: ['hat', '#5D86A5'], 1: ['band', '#5D86A5'], 2: ['scarf', '#AC5E50'], 3: ['fringe', '#AC5E50'], 4: ['mitten', '#63927D'], 5: ['thumb', '#63927D'] },
    hold: { 8: 0.7, 10: 1.2 },
  },
  LL16: {
    title: 'The stone and its shadow', titleChars: ['S'], titleColors: ['#879098'],
    endChars: ['S'], endColors: ['#879098'],
    words: { 0: ['stone', '#879098'], 1: ['shadow', '#879098'], 2: ['sun', '#D8A44E'], 7: ['shadow', '#879098'] },
    hold: { 4: 0.6, 8: 0.6, 9: 1.2 },
  },
  LL17: {
    title: 'Stripe, dot, stripe, dot', titleChars: ['S', 'D'], titleColors: ['#BB7159', '#588D91'],
    endChars: ['S', 'D'], endColors: ['#BB7159', '#588D91'],
    words: { 0: ['stripe', '#BB7159'], 1: ['dot', '#588D91'], 5: ['dot', '#588D91'] },
    hold: { 4: 0.7, 8: 1.2 },
  },
  LL18: {
    title: 'A feather drifts down', titleChars: ['F'], titleColors: ['#B591AE'],
    endChars: ['F'], endColors: ['#B591AE'],
    words: { 0: ['feather', '#B591AE'], 1: ['drifts', '#B591AE'], 3: ['stone', '#859399'], 5: ['still', '#B591AE'] },
    hold: { 1: 0.8, 2: 0.8, 5: 1.2 },
  },
  LL19: {
    title: 'Two halves of one page', titleChars: ['H'], titleColors: ['#7799AA'],
    endChars: ['H'], endColors: ['#7799AA'],
    words: { 0: ['whole', '#7799AA'], 1: ['middle', '#7799AA'], 3: ['half', '#7799AA'], 5: ['same size', '#7799AA'], 8: ['whole', '#7799AA'] },
    hold: { 2: 0.5, 5: 0.7, 8: 1.2 },
  },
  LL20: {
    title: 'A moon in the window', titleChars: ['M'], titleColors: ['#D8AB68'],
    endChars: ['M'], endColors: ['#D8AB68'],
    words: { 0: ['window', '#D8AB68'], 1: ['moon', '#D8AB68'], 3: ['one star', '#D8AB68'], 5: ['two stars', '#D8AB68'] },
    hold: { 2: 0.6, 5: 0.7, 7: 1.3 },
  },
};
