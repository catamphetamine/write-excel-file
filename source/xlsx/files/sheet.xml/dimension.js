import getCellAddress from '../../helpers/getCellAddress.js'

// A `<dimension/>` should be included in `sheet{id}.xml` files
// when the sheet bounds can be calculated upfront.
//
// A `<dimension/>` element is convenient for `.xlsx` file readers.
// Many lightweight parsers, data importers (like Pandas, Polars, or BI tools),
// and previewers read `<dimension ref="A1:Z100"/>` at the top of a `sheet{id}.xml` file
// to immediately allocate data structures or display row/column counts.
//
export default function generateDimension(tag, sheetData) {
	const [rowCount, columnCount] = getDimensions(sheetData)
	if (!rowCount || !columnCount) {
		// Although the `<dimension/>` element is optional according to the OpenXML specification,
		// many `.xlsx` file readers rely on it in order to pre-allocate the memory for the sheet data.
		// It's also common practice to include "<dimension ref="A1"/>" as a fallback for an empty sheet.
		// This way, a pential `.xlsx` file reader allocates the minimum possible amount of RAM.
		return '<dimension ref="A1"/>'
	}
	return `<dimension ref="${getCellAddress(0, 0)}:${getCellAddress(rowCount - 1, columnCount - 1)}"/>`
}

function getDimensions(sheetData) {
	const rowCount = sheetData.length
	let columnCount = 0
	let rowIndex = 0
	while (rowIndex < rowCount) {
		if (columnCount < sheetData[rowIndex].length) {
			columnCount = sheetData[rowIndex].length
		}
		rowIndex++
	}
	return [rowCount, columnCount]
}