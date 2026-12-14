'use strict';

function parseCsvRows(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  let closedQuote = false;

  text = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else { quoted = false; closedQuote = true; }
      } else {
        field += ch;
      }
    } else if (ch === ',' || ch === '\n' || ch === '\r') {
      row.push(field);
      field = '';
      closedQuote = false;
      if (ch !== ',') {
        rows.push(row);
        row = [];
        if (ch === '\r' && text[i + 1] === '\n') i++;
      }
    } else if (ch === '"' && field === '' && !closedQuote) {
      quoted = true;
    } else {
      if (ch === '"' || closedQuote) throw new Error('Invalid CSV quoting.');
      field += ch;
    }
  }
  if (quoted) throw new Error('Unclosed quoted CSV field.');
  if (field !== '' || row.length || closedQuote) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function parsePatternCsv(text, colorMap) {
  const rows = parseCsvRows(text);
  const header = rows.shift();
  if (!header || header.length !== 4 ||
      header.map(value => value.trim().toLowerCase()).join(',') !== 'x,y,code,color_name') {
    throw new Error('Expected CSV columns: x,y,code,color_name.');
  }

  const beads = [];
  const positions = new Set();
  const unknownCodes = new Set();
  let maxX = -1;
  let maxY = -1;
  for (const [index, row] of rows.entries()) {
    if (row.length === 1 && row[0].trim() === '') continue;
    if (row.length !== 4 || !/^\d+$/.test(row[0].trim()) || !/^\d+$/.test(row[1].trim())) {
      throw new Error(`Invalid coordinates or columns in CSV row ${index + 2}.`);
    }
    const x = Number(row[0].trim());
    const y = Number(row[1].trim());
    if (!Number.isSafeInteger(x) || !Number.isSafeInteger(y) || x >= 580 || y >= 580) {
      throw new Error(`Coordinates in CSV row ${index + 2} exceed the 580 × 580 limit.`);
    }
    const match = /^H(\d+)$/i.exec(row[2].trim());
    if (!match || !Number.isSafeInteger(Number(match[1]))) {
      throw new Error(`Invalid Hama color code in CSV row ${index + 2}.`);
    }
    const code = String(Number(match[1])).padStart(2, '0');
    const position = `${x},${y}`;
    if (positions.has(position)) throw new Error(`Duplicate coordinate ${position}.`);
    positions.add(position);
    if (!Object.hasOwn(colorMap, code)) unknownCodes.add(code);
    beads.push({ x, y, code });
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }
  if (!beads.length) throw new Error('The CSV does not contain any beads.');

  const platesX = Math.ceil((maxX + 1) / 29);
  const platesY = Math.ceil((maxY + 1) / 29);
  const colorCodes = Array.from({ length: platesY * 29 }, () => new Array(platesX * 29).fill(null));
  for (const { x, y, code } of beads) colorCodes[y][x] = code;
  return { platesX, platesY, colorCodes, unknownCodes: [...unknownCodes] };
}

if (typeof module !== 'undefined') module.exports = { parsePatternCsv };
