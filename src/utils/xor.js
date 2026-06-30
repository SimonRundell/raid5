/**
 * XOR and random data helpers for the RAID 5 parity trainer.
 * Kept framework-free so the same logic can be unit tested or reused
 * outside of React if needed.
 */

/**
 * XOR two single bits (0 or 1).
 * @param {number} a - First bit, 0 or 1.
 * @param {number} b - Second bit, 0 or 1.
 * @returns {number} The XOR result, 0 or 1.
 */
export function xorBit(a, b) {
  return a === b ? 0 : 1;
}

/**
 * XOR an array of bits together (used for 3+ drive parity).
 * @param {number[]} bits - Array of 0/1 values.
 * @returns {number} The cumulative XOR result, 0 or 1.
 */
export function xorBits(bits) {
  return bits.reduce((acc, bit) => xorBit(acc, bit), 0);
}

/**
 * XOR two equal-length binary strings, bit by bit.
 * @param {string} a - Binary string, e.g. "1011".
 * @param {string} b - Binary string of the same length.
 * @returns {string} The XOR result as a binary string.
 */
export function xorBinaryStrings(a, b) {
  let result = '';
  for (let i = 0; i < a.length; i += 1) {
    result += xorBit(Number(a[i]), Number(b[i]));
  }
  return result;
}

/**
 * XOR an array of equal-length binary strings together.
 * @param {string[]} strings - Array of binary strings, all the same length.
 * @returns {string} The XOR result as a binary string.
 */
export function xorAllBinaryStrings(strings) {
  return strings.reduce((acc, str) => xorBinaryStrings(acc, str), '0'.repeat(strings[0].length));
}

/**
 * Generate a random single bit.
 * @returns {number} 0 or 1.
 */
export function randomBit() {
  return Math.round(Math.random());
}

/**
 * Generate a random binary string of a given length.
 * @param {number} length - Number of bits to generate.
 * @returns {string} A random binary string, e.g. "10110100".
 */
export function randomByte(length = 8) {
  let result = '';
  for (let i = 0; i < length; i += 1) {
    result += randomBit();
  }
  return result;
}

/**
 * Convert a binary string to its hexadecimal representation.
 * @param {string} binary - Binary string, length should be a multiple of 4.
 * @returns {string} Uppercase hexadecimal string.
 */
export function binaryToHex(binary) {
  let hex = '';
  for (let i = 0; i < binary.length; i += 4) {
    const nibble = binary.slice(i, i + 4).padStart(4, '0');
    hex += parseInt(nibble, 2).toString(16).toUpperCase();
  }
  return hex;
}
