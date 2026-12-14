(() => {
  'use strict';

  const CONDITION_LIMIT = 1e8;
  const RESIDUAL_LIMIT = 1e-7;
  const DECIMAL = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
  const IDENTITY = [1, 0, 0, 0, 1, 0, 0, 0, 1];

  // Matrices are flat, row-major arrays. RGB vectors are columns in [0, 255]
  // units, and the output of matrix operations can extend beyond that range.
  function rowDot(matrix, start, r, g, b) {
    return matrix[start] * r + matrix[start + 1] * g + matrix[start + 2] * b;
  }

  function apply(matrix, [r, g, b]) {
    return [rowDot(matrix, 0, r, g, b), rowDot(matrix, 3, r, g, b), rowDot(matrix, 6, r, g, b)];
  }

  // Each entry of BA is a row of B dotted with a column of A.
  function multiply(b, a) {
    const product = new Array(9);
    for (let row = 0; row < 9; row += 3) {
      for (let column = 0; column < 3; column += 1) {
        product[row + column] = rowDot(b, row, a[column], a[column + 3], a[column + 6]);
      }
    }
    return product;
  }

  function adjugate([a, b, c, d, e, f, g, h, i]) {
    return [
      e * i - f * h, c * h - b * i, b * f - c * e,
      f * g - d * i, a * i - c * g, c * d - a * f,
      d * h - e * g, b * g - a * h, a * e - b * d,
    ];
  }

  function expandFirstRow(matrix, adj) {
    return matrix[0] * adj[0] + matrix[1] * adj[3] + matrix[2] * adj[6];
  }

  function det(matrix) {
    return expandFirstRow(matrix, adjugate(matrix));
  }

  function infinityNorm(matrix) {
    return Math.max(
      Math.abs(matrix[0]) + Math.abs(matrix[1]) + Math.abs(matrix[2]),
      Math.abs(matrix[3]) + Math.abs(matrix[4]) + Math.abs(matrix[5]),
      Math.abs(matrix[6]) + Math.abs(matrix[7]) + Math.abs(matrix[8]),
    );
  }

  function inverseResidual(matrix, inverse) {
    const difference = multiply(matrix, inverse).map((entry, index) => entry - IDENTITY[index]);
    return infinityNorm(difference);
  }

  // Used only when floating-point inversion is unsafe. Every finite double is
  // an integer multiple of 2^-1074, so integer cofactors can test for exact zero.
  function isExactlySingular(matrix) {
    const buffer = new DataView(new ArrayBuffer(8));
    const fractionMask = (1n << 52n) - 1n;
    const integers = Array.from(matrix, (entry) => {
      buffer.setFloat64(0, entry);
      const bits = buffer.getBigUint64(0);
      const exponent = (bits >> 52n) & 0x7ffn;
      const fraction = bits & fractionMask;
      const magnitude = exponent === 0n ? fraction : ((1n << 52n) | fraction) << (exponent - 1n);
      return bits >> 63n ? -magnitude : magnitude;
    });
    return det(integers) === 0n;
  }

  function analyze(matrix) {
    const scale = Math.max(...Array.from(matrix, Math.abs));
    if (scale === 0) return { status: 'singular', inverse: null };
    if (!Number.isFinite(scale)) return { status: 'unstable', inverse: null };

    const normalized = Array.from(matrix, (entry) => entry / scale);
    const adj = adjugate(normalized);
    const determinant = expandFirstRow(normalized, adj);

    if (determinant !== 0) {
      const inverseNormalized = adj.map((entry) => entry / determinant);
      const condition = infinityNorm(normalized) * infinityNorm(inverseNormalized);
      if (condition <= CONDITION_LIMIT && inverseResidual(normalized, inverseNormalized) <= RESIDUAL_LIMIT) {
        const inverse = inverseNormalized.map((entry) => (entry === 0 ? 0 : entry / scale));
        if (inverse.every(Number.isFinite)) return { status: 'invertible', inverse };
      }
    }

    const status = isExactlySingular(matrix) ? 'singular' : 'unstable';
    return { status, inverse: null };
  }

  function transform(matrix, rgba) {
    const result = new Float64Array(rgba.length);
    for (let offset = 0; offset < rgba.length; offset += 4) {
      const r = rgba[offset];
      const g = rgba[offset + 1];
      const b = rgba[offset + 2];
      result[offset] = rowDot(matrix, 0, r, g, b);
      result[offset + 1] = rowDot(matrix, 3, r, g, b);
      result[offset + 2] = rowDot(matrix, 6, r, g, b);
      result[offset + 3] = rgba[offset + 3];
    }
    return result;
  }

  function display(rgba) {
    return new Uint8ClampedArray(rgba);
  }

  function parse(str) {
    const text = str.trim();
    if (!DECIMAL.test(text)) return null;
    const number = Number(text);
    if (!Number.isFinite(number) || Math.abs(number) > 4) return null;
    if (number === 0) {
      const mantissa = text.split(/e/i)[0];
      return /[1-9]/.test(mantissa) ? null : 0;
    }
    return Math.abs(number) < 1e-6 ? null : number;
  }

  const RGB = { apply, multiply, det, analyze, transform, display, parse };
  globalThis.RGB = RGB;
  if (typeof module !== 'undefined' && module.exports) module.exports = RGB;
})();
