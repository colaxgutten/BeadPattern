'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { parsePatternCsv } = require('../src/csv');

const palette = { '01': {}, '18': {} };
const header = 'x,y,code,color_name\n';

test('imports quoted fields, unknown colors, sparse beads and partial plates', () => {
  const result = parsePatternCsv('\uFEFF' + header +
    '0,0,H18,Black\r\n29,1,H108,"Purple, ""dark"""\r\n', palette);
  assert.equal(result.platesX, 2);
  assert.equal(result.platesY, 1);
  assert.equal(result.colorCodes.length, 29);
  assert.equal(result.colorCodes[0].length, 58);
  assert.equal(result.colorCodes[0][0], '18');
  assert.equal(result.colorCodes[1][29], '108');
  assert.equal(result.colorCodes[0][1], null);
  assert.equal(result.colorCodes[28][57], null);
  assert.deepEqual(result.unknownCodes, ['108']);
});

test('rejects malformed, duplicate, out-of-bounds, or empty input', () => {
  for (const [csv, error] of [
    ['wrong,header\n', /Expected CSV columns/],
    [header, /does not contain any beads/],
    [header + '-1,0,H18,Black', /Invalid coordinates/],
    [header + '580,0,H18,Black', /580/],
    [header + '0,0,unknown,Black', /Invalid Hama/],
    [header + '0,0,H18,Black\n0,0,H01,White', /Duplicate coordinate/],
    [header + '0,0,H18,"Black', /Unclosed/],
    [header + '0,0,H18,"Black"x', /quoting/]
  ]) {
    assert.throws(() => parsePatternCsv(csv, palette), error);
  }
});
