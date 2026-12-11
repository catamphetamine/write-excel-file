import generateRow from './row.js'

export default function generateSheetData(tag, sheetData, ...args) {
	const sheetDataXml = sheetData.map((row, index) => {
		return generateRow(tag, row, index, ...args)
	}).join('')

	return tag('sheetData', null, sheetDataXml)
}