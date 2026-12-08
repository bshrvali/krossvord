// Builds criss-cross grids from scripts/words.txt. Deterministic: same input, same output.
// Only letters of listed words are placed, and no two words touch except where they cross.
const fs = require('fs');
const path = require('path');

const words = fs.readFileSync(path.join(__dirname, 'words.txt'), 'utf8').trim().split('\n')
  .map((l) => { const [answer, text] = l.split('|'); return { answer, text, letters: Array.from(answer) }; });
if (new Set(words.map((w) => w.answer)).size !== words.length) throw new Error('duplicate word');

const SPECS = ['easy', 'easy', 'medium', 'easy', 'medium', 'hard', 'easy', 'medium', 'hard', 'hard'];
const SIZE = { easy: { side: 9, count: 8 }, medium: { side: 11, count: 12 }, hard: { side: 11, count: 15 } };

let seed = 20261209;
const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function fits(grid, side, w, r, c, down) {
  const dr = down ? 1 : 0, dc = down ? 0 : 1, n = w.letters.length;
  const at = (y, x) => (y < 0 || x < 0 || y >= side || x >= side ? null : grid[y][x]);
  if (r < 0 || c < 0 || r + dr * (n - 1) >= side || c + dc * (n - 1) >= side) return 0;
  if (at(r - dr, c - dc) || at(r + dr * n, c + dc * n)) return 0;
  let crossings = 0;
  for (let i = 0; i < n; i++) {
    const y = r + dr * i, x = c + dc * i, cell = grid[y][x];
    if (cell) {
      if (cell.ch !== w.letters[i] || cell[down ? 'down' : 'across']) return 0;
      crossings++;
    } else if (at(y + dc, x + dr) || at(y - dc, x - dr)) return 0;
  }
  return crossings < n ? crossings : 0;
}

function put(grid, w, r, c, down) {
  w.letters.forEach((ch, i) => {
    const y = r + (down ? i : 0), x = c + (down ? 0 : i);
    grid[y][x] ||= { ch };
    grid[y][x][down ? 'down' : 'across'] = true;
  });
}

function attempt(pool, { side, count }) {
  const grid = Array.from({ length: side }, () => Array(side).fill(null));
  const order = shuffle([...pool]);
  const first = order.find((w) => w.letters.length >= 5 && w.letters.length <= side);
  put(grid, first, Math.floor(side / 2), Math.floor((side - first.letters.length) / 2), false);
  const used = [first];
  let score = 0;
  while (used.length < count) {
    let best = null;
    for (const w of order) {
      if (used.includes(w) || w.letters.length > side) continue;
      for (let r = 0; r < side; r++) for (let c = 0; c < side; c++) for (const down of [false, true]) {
        const x = fits(grid, side, w, r, c, down);
        const value = x * 10 + w.letters.length + rand() * 4;
        if (x && (!best || value > best.value)) best = { w, r, c, down, x, value };
      }
    }
    if (!best) break;
    put(grid, best.w, best.r, best.c, best.down);
    used.push(best.w);
    score += best.x;
  }
  return { grid, used, score: used.length * 100 + score };
}

function trim(grid) {
  const rows = grid.map((r) => r.map((c) => (c ? c.ch : '#')));
  while (rows[0].every((c) => c === '#')) rows.shift();
  while (rows.at(-1).every((c) => c === '#')) rows.pop();
  while (rows.every((r) => r[0] === '#')) rows.forEach((r) => r.shift());
  while (rows.every((r) => r.at(-1) === '#')) rows.forEach((r) => r.pop());
  return rows;
}

function clues(rows) {
  const open = (r, c) => rows[r]?.[c] !== undefined && rows[r][c] !== '#';
  const across = [], down = [];
  let number = 1;
  rows.forEach((line, row) => line.forEach((_, col) => {
    if (!open(row, col)) return;
    let started = false;
    for (const [direction, dr, dc, list] of [['across', 0, 1, across], ['down', 1, 0, down]]) {
      if (open(row - dr, col - dc) || !open(row + dr, col + dc)) continue;
      let answer = '', length = 0;
      while (open(row + dr * length, col + dc * length)) { answer += rows[row + dr * length][col + dc * length]; length++; }
      const word = words.find((w) => w.answer === answer);
      if (!word) throw new Error(`unlisted word ${answer}`);
      list.push({ number, direction, row, col, length, answer, text: word.text });
      started = true;
    }
    if (started) number++;
  }));
  return { across, down };
}

const usedSoFar = new Set();
const puzzles = SPECS.map((difficulty, i) => {
  const spec = SIZE[difficulty];
  const pool = words.filter((w) => !usedSoFar.has(w.answer));
  let best = null;
  for (let t = 0; t < 250; t++) { const a = attempt(pool, spec); if (!best || a.score > best.score) best = a; }
  if (best.used.length < spec.count) throw new Error(`puzzle ${i + 1}: only ${best.used.length}/${spec.count}`);
  best.used.forEach((w) => usedSoFar.add(w.answer));
  const rows = trim(best.grid);
  return {
    id: `az-${String(i + 1).padStart(3, '0')}`,
    title: `Krossvord №${i + 1}`,
    difficulty,
    width: rows[0].length,
    height: rows.length,
    rows: rows.map((r) => r.join('')),
    ...clues(rows),
    date: `2026-12-${String(i + 1).padStart(2, '0')}`,
  };
});

fs.writeFileSync(path.join(__dirname, '../src/data/puzzles/puzzles.json'), JSON.stringify(puzzles, null, 1) + '\n');
for (const p of puzzles) console.log(p.id, p.difficulty, `${p.width}x${p.height}`, p.across.length + p.down.length, 'words\n' + p.rows.join('\n').replace(/#/g, '·'));
