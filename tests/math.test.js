const { strict: assert } = require('node:assert');
const { test } = require('node:test');
const RGB = require('../src/math.js');

const identity = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const zero = Array(9).fill(0);
const swap = [0, 0, 1, 0, 1, 0, 1, 0, 0];
const doubleRed = [2, 0, 0, 0, 1, 0, 0, 0, 1];
const gray = [0.25, 0.5, 0.25, 0.25, 0.5, 0.25, 0.25, 0.5, 0.25];
const pixel = [160, 80, 40];

test('identity and zero map an RGB column to itself and to black', () => {
  assert.deepEqual(RGB.apply(identity, pixel), [160, 80, 40]);
  assert.deepEqual(RGB.apply(zero, pixel), [0, 0, 0]);
  assert.deepEqual(RGB.multiply(identity, doubleRed), doubleRed);
  assert.deepEqual(RGB.multiply(zero, doubleRed), zero);
});

test('matrix rows mix the channels in the expected order', () => {
  assert.deepEqual(RGB.apply(swap, pixel), [40, 80, 160]);
  assert.deepEqual(RGB.apply(doubleRed, pixel), [320, 80, 40]);
  assert.deepEqual(RGB.apply(gray, pixel), [90, 90, 90]);
  assert.deepEqual(RGB.apply(gray, [120, 100, 40]), [90, 90, 90]);
  const mix = [1, -0.25, 0.5, 0.125, 0.75, -0.25, 0.5, -1, 1.25];
  assert.deepEqual(RGB.apply(mix, pixel), [160, 70, 50]);
});

test('composition matches sequential steps and exhibits noncommutativity', () => {
  const redGainThenSwap = RGB.multiply(swap, doubleRed);
  const swapThenRedGain = RGB.multiply(doubleRed, swap);
  assert.deepEqual(redGainThenSwap, [0, 0, 1, 0, 1, 0, 2, 0, 0]);
  assert.deepEqual(swapThenRedGain, [0, 0, 2, 0, 1, 0, 1, 0, 0]);
  assert.deepEqual(RGB.apply(redGainThenSwap, pixel), [40, 80, 320]);
  assert.deepEqual(RGB.apply(swapThenRedGain, pixel), [80, 80, 160]);
  assert.deepEqual(RGB.apply(redGainThenSwap, pixel), RGB.apply(swap, RGB.apply(doubleRed, pixel)));
  assert.deepEqual(RGB.apply(swapThenRedGain, pixel), RGB.apply(doubleRed, RGB.apply(swap, pixel)));

  const a = [1, 2, 0, 0, 1, 3, 2, 0, 1];
  const b = [0, 1, 1, 2, 0, -1, 1, 1, 0];
  assert.deepEqual(RGB.multiply(b, a), [2, 1, 4, 0, 4, -1, 1, 3, 3]);
});

test('determinant measures signed volume scaling', () => {
  assert.equal(RGB.det(identity), 1);
  assert.equal(RGB.det(zero), 0);
  assert.equal(RGB.det(swap), -1);
  assert.equal(RGB.det(doubleRed), 2);
  assert.equal(RGB.det(gray), 0);
  assert.equal(RGB.det([2, 1, 1, 1, 3, 2, 1, 0, 0]), -1);
});

test('inversion returns known entries and composes to identity', () => {
  assert.deepEqual(RGB.analyze(identity), { status: 'invertible', inverse: identity });
  assert.deepEqual(RGB.analyze(swap), { status: 'invertible', inverse: swap });
  assert.deepEqual(RGB.analyze(doubleRed), { status: 'invertible', inverse: [0.5, 0, 0, 0, 1, 0, 0, 0, 1] });

  const matrix = [2, 1, 1, 1, 3, 2, 1, 0, 0];
  const { status, inverse } = RGB.analyze(matrix);
  assert.equal(status, 'invertible');
  const expected = [0, 0, 1, -2, 1, 3, 3, -1, -5];
  inverse.forEach((entry, index) => assert.ok(Math.abs(entry - expected[index]) < 1e-12));
  [RGB.multiply(matrix, inverse), RGB.multiply(inverse, matrix)].forEach((product) => {
    product.forEach((entry, index) => assert.ok(Math.abs(entry - identity[index]) < 1e-12));
  });
});

test('singular transformations have no unique inverse', () => {
  const singular = { status: 'singular', inverse: null };
  assert.deepEqual(RGB.analyze(gray), singular);
  assert.deepEqual(RGB.analyze(zero), singular);
  assert.deepEqual(RGB.analyze([1, 2, 3, 4, 5, 6, 5, 7, 9]), singular);
  assert.deepEqual(RGB.analyze([1, 2, 3, 2, 4, 6, 3, 6, 9]), singular);
});

test('ill-conditioned matrices are distinguished from well-conditioned small matrices', () => {
  const near = [1, 1, 0, 1, 1.0000000001, 0, 0, 0, 1];
  assert.ok(RGB.det(near) > 0);
  assert.deepEqual(RGB.analyze(near), { status: 'unstable', inverse: null });

  // The exact determinant is -delta², but both products round to the same double.
  const delta = 2 ** -27;
  const cancellation = [1, 1 + delta, 0, 1 + delta, 1 + 2 * delta, 0, 0, 0, 1];
  assert.equal(RGB.det(cancellation), 0);
  assert.deepEqual(RGB.analyze(cancellation), { status: 'unstable', inverse: null });

  const tiny = [1e-6, 0, 0, 0, 1e-6, 0, 0, 0, 1e-6];
  assert.ok(RGB.det(tiny) > 0 && RGB.det(tiny) < 1e-17);
  assert.deepEqual(RGB.analyze(tiny), { status: 'invertible', inverse: [1e6, 0, 0, 0, 1e6, 0, 0, 0, 1e6] });
});

test('decimal matrix input rejects malformed, nonfinite, or out-of-range values', () => {
  const examples = [['-4', -4], ['4', 4], ['  +.5  ', 0.5], ['1e-6', 1e-6], ['-1E-6', -1e-6], ['-0', 0], ['0e-1000', 0]];
  for (const [text, expected] of examples) assert.equal(RGB.parse(text), expected);
  for (const text of ['', '  ', '-', '.', '1,2', '1/2', 'NaN', 'Infinity', '1e999', '1.2x', '0x2', '0b10', '-4.1', '4.1', '5e-7', '-5e-7', '1e-999']) {
    assert.equal(RGB.parse(text), null, text);
  }
});

test('display clipping and rounding preserve the float data used by inverse recovery', () => {
  const input = new Uint8ClampedArray([160, 80, 41, 127, 250, 5, 1, 255]);
  const matrix = [2, 0, 0, 0, -1, 0, 0, 0, 0.5];
  const raw = RGB.transform(matrix, input);
  assert.deepEqual(raw, new Float64Array([320, -80, 20.5, 127, 500, -5, 0.5, 255]));
  const shown = RGB.display(raw);
  assert.deepEqual(shown, new Uint8ClampedArray([255, 0, 20, 127, 255, 0, 0, 255]));
  assert.deepEqual(raw, new Float64Array([320, -80, 20.5, 127, 500, -5, 0.5, 255]));
  const { inverse } = RGB.analyze(matrix);
  assert.deepEqual(RGB.transform(inverse, raw), new Float64Array([160, 80, 41, 127, 250, 5, 1, 255]));
  assert.deepEqual(RGB.transform(inverse, shown), new Float64Array([127.5, 0, 40, 127, 127.5, 0, 0, 255]));
});
