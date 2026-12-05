/**
 * Gets spreadsheet cell string coordinate from row index and column index.
 * @param {number} rowIndex
 * @param {number} columnIndex
 * @returns {string}
 */
export default function getCellAddress(rowIndex, columnIndex) {
  return `${getAlphabeticCodeForNumber(columnIndex + 1)}${rowIndex + 1}`
}

// `26` letters in the alphabet: from "A" to "Z".
const LETTERS_COUNT = 26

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