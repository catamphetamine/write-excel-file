import generateCell from './cell.js'
import getCellStyleProperties from './helpers/getCellStyleProperties.js'
import isCellObject from '../../helpers/isCellObject.js'

export default function generateRow(tag, row, index, ...args) {
	// Calculate row height.
	let rowHeight
	for (const cell of row) {
		if (isCellObject(cell)) {
			if (cell.height) {
				if (rowHeight === undefined || rowHeight < cell.height) {
					rowHeight = cell.height
				}
			}
		}
	}

	const rowIndex = index

	// if (INCLUDE_ROW_ELEMENT_SPANS_ATTRIBUTE) {
	//  // While iterating over the cells, find out the first and last non-empty cell number.
	// 	let firstNonEmptyCellIndex = -1
	// 	let lastNonEmptyCellIndex = -1
	// }

	// Generate `<c>` elements.
	const cellXmls = row
		.map((cell, index) => {
			// Generate `<c>` element XML.
			return getCellXml(tag, cell, index, rowIndex, ...args)

			// const cellXml = getCellXml(tag, cell, index, rowIndex, ...args)
			// // If this cell is not empty, mark this column as non-empty.
			// if (cellXml) {
			// 	if (INCLUDE_ROW_ELEMENT_SPANS_ATTRIBUTE) {
			// 		if (firstNonEmptyCellIndex === -1) {
			// 			firstNonEmptyCellIndex = index
			// 		}
			// 		lastNonEmptyCellIndex = index
			// 	}
			// }
			// // Return the `<c>` element XML.
			// return cellXml
		})

	// It could've skipped this row entirely if it's empty
	// but it wouldn't make sense to include many empty rows
	// in the `sheetData` to begin with, so such "premature optimization"
	// is not really required here.
	//
	// if (!cellXmls && !rowHeight) {
	// 	return ''
	// }

	const rowAttributes = {
		// Add an optional `r` attribute, which represents a 1-based row number.
		r: index + 1
	}

	// if (INCLUDE_ROW_ELEMENT_SPANS_ATTRIBUTE) {
	// 	// Add an optional `spans` attribute, which is a space-delimited list of "start:end" column indexes
	// 	// indicating which columns contain data or formatting in this row (e.g., spans="1:5" or spans="1:4 7:12").
	// 	// It helps the parsing engine allocate memory efficiently before stepping through individual cells.
	// 	rowAttributes.spans = firstNonEmptyCellIndex === -1 ? undefined : (firstNonEmptyCellIndex + 1) + ':' + (lastNonEmptyCellIndex + 1)
	// }

	// If custom row hight was provided, set it in the row attributes.
	if (rowHeight) {
		rowAttributes.ht = rowHeight
		rowAttributes.customHeight = 1
	}

	// Generate `<row>` XML.
	return tag('row', rowAttributes, cellXmls.join(''), index)
}

// Generates `<c>` XML.
function getCellXml(
	tag,
	cell,
	index,
	rowIndex,
	findOrCreateCellStyle,
	findOrCreateSharedString,
	hasDefaultFont,
	dateFormat,
	features
) {
	// If the cell is only represented by its value,
	// i.e. it doesn't have any custom styles,
	// and the value is empty then such cell can be skipped.
	if (isEmpty(cell)) {
		return ''
	}

	// A cell could be represented either by just a `value` or by an object having a `value` property.
	const cellObject = isCellObject(cell) ? cell : { value: cell }

	const cellStyleProperties = getCellStyleProperties(cellObject, features)

	let {
		type,
		value,
		format,
		formula
	} = cellObject

	if (isEmpty(value)) {
		value = null
		if (formula && !type) {
			throw new Error(`\`type\` missing for \`formula\`: ${formula}`)
		}
	} else {
		// Get cell value type.
		if (type === undefined) {
			type = detectValueType(value)
			if (type === undefined) {
				// The default cell value type is `String`.
				type = String
				value = String(value)
			}
		}
	}

	// Validate `format` property.
	if (format) {
		const getCellCoordinatesInfo = () => ` in row ${rowIndex + 1} column ${index + 1}`
		// When a cell is empty and has no `type`, its `type` is unknown, so there's nothing to validate.
		if (type !== undefined && type !== Date && type !== Number && type !== String && type !== 'Formula') {
			throw new Error(`\`format\` not supported for cell${getCellCoordinatesInfo()}`) // \`format\` is only supported for cell \`type\` of \`Date\`, \`Number\`, \`String\` or \`"Formula"\`
		}
		if (type === String && format !== '@') {
			throw new Error(`Unsupported \`format\` for text cell${getCellCoordinatesInfo()}: ${format}`)
		}
	} else {
		if (type === Date) {
			format = dateFormat
		}
	}

	const hasFormat = Boolean(format)
	const hasCellStyle = Boolean(cellStyleProperties)

	let cellStyleId
	if (
		hasDefaultFont ||
		hasFormat ||
		hasCellStyle
	) {
		cellStyleId = findOrCreateCellStyle({
			format,
			...cellStyleProperties
		})
	}

	return generateCell(
		tag,
		index,
		rowIndex,
		value,
		type,
		formula,
		cellStyleId,
		findOrCreateSharedString
	)
}

function isEmpty(value) {
  return value === undefined || value === null || value === ''
}

function detectValueType(value) {
  switch (typeof value) {
    case 'string':
      return String
    case 'number':
      return Number
    case 'boolean':
      return Boolean
    default:
      if (value instanceof Date) {
        return Date
      }
  }
}

// Google's AI agenst advised that `<row spans/>` attribute should be omitted:
//
// You should omit the spans attribute when writing an .xlsx file from scratch.
// It is strictly an optional performance optimization hint in the OpenXML specification,
// and leaving it out prevents potential file corruption or layout issues if calculated inaccurately.
//
// • Excel and other spreadsheet processors (like LibreOffice, Google Sheets, and Pandas)
//   do not require it to parse or render rows properly.
//
// • The attribute only tells Excel the column range of populated cells in a row (e.g., spans="1:5")
//   so it can pre-allocate memory during loading. Modern Excel engines handle dynamic memory allocation
//   efficiently without it.
//
// When You Might Have Included It, But It's Still Not Justified:
//
// • If you are generating massive spreadsheets (hundreds of thousands of rows) where you already know
//   the exact start and end column indices before serializing the row, including spans="1:N" can provide
//   a negligible memory-allocation speedup in older versions of desktop Excel.
//
// const INCLUDE_ROW_ELEMENT_SPANS_ATTRIBUTE = false