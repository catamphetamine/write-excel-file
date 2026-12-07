// https://stackoverflow.com/questions/451452/valid-characters-for-excel-sheet-names
// Sheet name can't be empty.
// Sheet name shouldn't exceed 31 characters.
// Sheet name shouldn't contain any of the following characters: []/\:*?
// Sheet name shouldn't start or end with an apostrophe.
// Sheet names should be unique, ignoring case.

const ILLEGAL_CHARACTERS_IN_SHEET_NAME = /[\[\]\/\\:*?]+/

export default function validateSheetName(sheetName) {
  if (!sheetName) {
  	throw new Error('Sheet name is ""')
  }
  if (sheetName.length > 31) {
  	throw new Error(`Sheet name too long (> 31): "${sheetName}"`)
  }
  if (ILLEGAL_CHARACTERS_IN_SHEET_NAME.test(sheetName)) {
  	throw new Error(`Sheet name has illegal chars: "${sheetName}"`)
  }
  if (sheetName[0] === "'" || sheetName[sheetName.length - 1] === "'") {
  	throw new Error(`Sheet name starts or ends with an apostrophe: "${sheetName}"`)
  }
}

export function validateSheetNamesAreUnique(sheetNames) {
  // Excel compares sheet names ignoring case: "Data" and "data" can't both be used.
  const lowerCaseSheetNames = new Set()
  for (const sheetName of sheetNames) {
  	const lowerCaseSheetName = sheetName.toLowerCase()
  	if (lowerCaseSheetNames.has(lowerCaseSheetName)) {
  		throw new Error(`Duplicate sheet name: "${sheetName}"`)
  	}
  	lowerCaseSheetNames.add(lowerCaseSheetName)
  }
}