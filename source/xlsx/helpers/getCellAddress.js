/**
 * Creates a cell's "address" from row index and column index.
 *
 * A cell address (also called "cell reference") could be of three kinds:
 *
 * * Absolute reference ($A$1) — Locks both the column and row so they stay fixed when a formula is copied or moved.
 * * Relative reference (A1) — Shifts both the column and row automatically based on where the formula is copied.
 * * Mixed reference ($A1 or A$1) — Locks either the column or the row while letting the other adjust.
 *
 * This function is capable of producing any such type of "reference":
 *
 * * To produce an "absolute reference", pass `true` as the third and the fourth argument.
 * * To produce a "relative reference", either omit the third and the fourth argument, or pass `false` as the third and the fourth argument.
 * * To produce a "mixed reference", pass `true` as the third argument if you'd like to lock the row, or `true` as the fourth argument if you'd like to lock the column.
 *
 * @param {number} rowIndex
 * @param {number} columnIndex
 * @param {boolean} [absoluteRow] — Pass `true` to lock the row. This will add a dollar sign ("$") before the row.
 * @param {boolean} [absoluteColumn] — Pass `true` to lock the column. This will add a dollar sign ("$") before the column.
 * @returns {string}
 */
export default function getCellAddress(rowIndex, columnIndex, absoluteRow, absoluteColumn) {
  return `${absoluteColumn ? '$' : ''}${getAlphabeticCodeForNumber(columnIndex + 1)}${absoluteRow ? '$' : ''}${rowIndex + 1}`
}

// `26` letters in the alphabet: from "A" to "Z".
const LETTERS_COUNT = 26

// When `number` is `< 0` it will enter an infinite recursion
// and then throw a "Maximum call stack size" error.
function getAlphabeticCodeForNumber(number) {
  const letterIndex = (number - 1) % LETTERS_COUNT
  const higherOrderLettersNumber = Math.floor((number - 1) / LETTERS_COUNT)
  // Letter "character codes" start at `97`,
  // i.e. the "character code" of letter "A" is `97`.
  // Hence, a "character code" of a letter is the letter's alphabetic index + `97`.
  const letter = String.fromCharCode(letterIndex + 97).toUpperCase()
  if (higherOrderLettersNumber === 0) {
    return letter
  }
  return getAlphabeticCodeForNumber(higherOrderLettersNumber) + letter
}