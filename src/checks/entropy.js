/**
 * Entropy in bits: length * log2(size of the character pool the password draws from).
 */

const POOLS = [
  [/[a-z]/, 26],
  [/[A-Z]/, 26],
  [/[0-9]/, 10],
  [/[^A-Za-z0-9]/, 33], // printable ASCII symbols incl. space
];

export function poolSize(password) {
  return POOLS.reduce((size, [re, n]) => (re.test(password) ? size + n : size), 0);
}

export function calculateEntropy(password) {
  const pool = poolSize(password);
  return pool === 0 ? 0 : password.length * Math.log2(pool);
}

// Smallest p < n such that the whole string is its first p characters repeated, else n.
function repeatPeriod(chars) {
  const n = chars.length;
  for (let p = 1; p <= n / 2; p++) {
    if (n % p !== 0) continue;
    if (chars.every((c, i) => c === chars[i % p])) return p;
  }
  return n;
}

/**
 * Entropy estimate that does not credit predictable structure the way the naive
 * `length * log2(pool)` figure does:
 *   - a string made of one unit repeated k times counts the unit plus log2(k) bits;
 *   - a character equal to, or one code point away from, its neighbour (`aaa`, `abc`, `321`) adds 1 bit;
 *   - a character seen earlier in the password is worth half a fresh one.
 * Length is counted in code points, so emoji are not double counted. Still an upper
 * bound for human-chosen passwords; it is only meant to stop obvious inflation.
 */
export function effectiveEntropy(password) {
  const chars = Array.from(password);
  const n = chars.length;
  if (n === 0) return 0;

  const p = repeatPeriod(chars);
  if (p < n) {
    return effectiveEntropy(chars.slice(0, p).join("")) + Math.log2(n / p);
  }

  const bitsPerChar = Math.log2(poolSize(password));
  const seen = new Set();
  let bits = 0;
  chars.forEach((c, i) => {
    const prev = i > 0 ? chars[i - 1].codePointAt(0) : null;
    const step = prev === null ? null : Math.abs(c.codePointAt(0) - prev);
    if (step !== null && step <= 1) bits += 1;
    else if (seen.has(c)) bits += bitsPerChar / 2;
    else bits += bitsPerChar;
    seen.add(c);
  });
  return bits;
}
