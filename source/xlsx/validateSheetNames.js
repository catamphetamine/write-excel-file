// https://stackoverflow.com/questions/451452/valid-characters-for-excel-sheet-names
// Sheet name can't be empty.
// Sheet name shouldn't exceed 31 characters.
// Sheet name shouldn't contain any of the following characters: []/\:*?
// Sheet name shouldn't start or end with an apostrophe.
// Sheet name shouldn't be "History" (a reserved word in Excel).
// Sheet names should be unique, ignoring case.

export default function validateSheetNames(sheetNames) {
	for (const sheetName of sheetNames) {
		validateSheetName(sheetName)
	}
	// All sheet names must be unique, otherwise Excel will reject the file as a corrupt one.
	validateSheetNamesUniqueness(sheetNames)
}

const ILLEGAL_CHARACTERS_IN_SHEET_NAME = /[\[\]\/\\:*?]+/

function validateSheetName(sheetName) {
	if (!sheetName) {
		throw new Error('Sheet name is ""')
	}
	if (sheetName.length > 31) {
		throw new Error(`Sheet name too long (> 31): "${sheetName}"`)
	}
	if (ILLEGAL_CHARACTERS_IN_SHEET_NAME.test(sheetName)) {
		throw new Error(`Sheet name has illegal chars: "${sheetName}"`)
	}
	if (sheetName[0] === '\'' || sheetName[sheetName.length - 1] === '\'') {
		throw new Error(`Sheet name starts or ends with an apostrophe: "${sheetName}"`)
	}
	if (sheetName.toLowerCase() === 'history') {
		throw new Error(`Sheet name is a reserved word in Excel: "${sheetName}"`)
	}
}

function validateSheetNamesUniqueness(sheetNames) {
	// Excel compares sheet names ignoring case,
	// so "Data" and "data" sheet names can't both be used.
	const lowerCaseSheetNames = sheetNames.map(_ => _.toLowerCase())
	let i = 0
	while (i < sheetNames.length) {
		if (lowerCaseSheetNames.indexOf(sheetNames[i].toLowerCase()) !== i) {
			throw new Error(`Duplicate sheet name: "${sheetNames[i]}"`)
		}
		i++
	}
}