// Real symbologies, so a phone camera can read the labels on the page: UPC-A for items, Code 128 B for shelves.

const L_CODES = [
  "0001101", "0011001", "0010011", "0111101", "0100011",
  "0110001", "0101111", "0111011", "0110111", "0001011",
];

const invert = (bits: string) =>
  bits.replace(/[01]/g, (bit) => (bit === "0" ? "1" : "0"));

export function upcCheckDigit(first11: string): number {
  const sum = [...first11].reduce(
    (total, digit, index) => total + Number(digit) * (index % 2 === 0 ? 3 : 1),
    0,
  );
  return (10 - (sum % 10)) % 10;
}

export const isValidUpc = (code: string) =>
  /^\d{12}$/.test(code) && upcCheckDigit(code.slice(0, 11)) === Number(code[11]);

export const formatUpc = (code: string) =>
  `${code[0]} ${code.slice(1, 6)} ${code.slice(6, 11)} ${code[11]}`;

export interface UpcBars {
  modules: string;
  /** Guards and the two outer digits run down beside the printed digits. */
  tall: boolean[];
}

export function upcA(code: string): UpcBars {
  if (!isValidUpc(code)) throw new Error(`Not a UPC-A code: ${code}`);
  const digits = [...code].map(Number);
  const parts: [string, boolean][] = [["101", true]];
  digits.slice(0, 6).forEach((digit, index) => parts.push([L_CODES[digit], index === 0]));
  parts.push(["01010", true]);
  digits.slice(6).forEach((digit, index) => parts.push([invert(L_CODES[digit]), index === 5]));
  parts.push(["101", true]);
  return {
    modules: parts.map(([bits]) => bits).join(""),
    tall: parts.flatMap(([bits, tall]) => [...bits].map(() => tall)),
  };
}

// Bar and space widths for symbol values 0–106 (103–105 are the starts, 106 the stop).
const CODE_128 = (
  "212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 " +
  "221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 " +
  "221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 " +
  "212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 " +
  "231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 " +
  "231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 " +
  "314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 " +
  "112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 " +
  "111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 " +
  "214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 " +
  "114131 311141 411131 211412 211214 211232 2331112"
).split(" ");

const START_B = 104;
const STOP = 106;

const symbol = (value: number) =>
  [...CODE_128[value]]
    .map((width, index) => (index % 2 === 0 ? "1" : "0").repeat(Number(width)))
    .join("");

export function code128(text: string): string {
  const values = [...text].map((char) => {
    const value = char.charCodeAt(0) - 32;
    if (value < 0 || value > 95) throw new Error(`Not in Code 128 B: ${char}`);
    return value;
  });
  const checksum =
    values.reduce((sum, value, index) => sum + value * (index + 1), START_B) % 103;
  return [START_B, ...values, checksum, STOP].map(symbol).join("");
}
