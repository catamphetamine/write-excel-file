import findElement from '../../xml/findElement.js'
import replaceElement from '../../xml/replaceElement.js'
import sanitizeTextContent from '../../xml/sanitizeTextContent.js'
import insertElementMarkupAccordingToOrderOfSiblings from '../../xml/insertElementMarkupAccordingToOrderOfSiblings.js'

import getCellAddress from '../helpers/getCellAddress.js'
import getOrderOfSiblings from '../helpers/getOrderOfSiblings.js'

export default {
	files: {
		transform: {
			'xl/worksheets/sheet{id}.xml': {
				// The `.xlsx` specification demands `<autoFilter/>` element to go after `<sheetData/>`
				// and before `<mergeCells/>`, `<conditionalFormatting/>` and `<drawing/>` elements.
				// Because `<drawing/>` element is added before any of the `insert()`s of any features,
				// this feature has to use a `transform()` function instead of an `insert()` function,
				// same as the "conditional formatting" feature does.
				transform: (xml, sheetOptions) => {
					const { autoFilter } = sheetOptions
					if (autoFilter) {
						return insertElementMarkupAccordingToOrderOfSiblings(
							xml,
							`<autoFilter ref="${getCellRange(autoFilter)}"/>`,
							getOrderOfSiblings('xl/worksheets/sheet{id}.xml', 'worksheet'),
							'worksheet'
						)
					}
					return xml
				}
			},

			'xl/workbook.xml': {
				transform: (xml, sheetsOptions) => {
					// Along with the `<autoFilter/>` element in a sheet, Excel also writes a hidden
					// `_xlnm._FilterDatabase` defined name pointing at the same cell range.
					// The filter does appear without it, but Excel uses that defined name to remember
					// which range a filter applies to, so omitting it makes "Reapply" and "Clear"
					// misbehave on a re-saved file.
					const definedNamesXml = getFilterDatabaseDefinedNamesXml(sheetsOptions)
					if (definedNamesXml) {
						// `xl/workbook.xml` always contains a `<definedNames/>` element,
						// but it is written as a self-closing one when there're no defined names.
						const definedNamesElement = findElement(xml, 'definedNames')
						if (definedNamesElement) {
							// Preserve any defined names that could have been added by another feature.
							const existingDefinedNamesXml = definedNamesElement.selfClosingTag
								? ''
								: xml.slice(definedNamesElement.openingTagEndIndex + 1, definedNamesElement.closingTagStartIndex)
							return replaceElement(
								xml,
								definedNamesElement,
								`<definedNames>${existingDefinedNamesXml}${definedNamesXml}</definedNames>`
							)
						}
						return insertElementMarkupAccordingToOrderOfSiblings(
							xml,
							`<definedNames>${definedNamesXml}</definedNames>`,
							getOrderOfSiblings('xl/workbook.xml', 'workbook'),
							'workbook'
						)
					}
					return xml
				}
			}
		}
	}
}

// Cell range example: "A1:C5".
function getCellRange({ from, to }) {
	return getCellAddress(from.row - 1, from.column - 1) + ':' + getCellAddress(to.row - 1, to.column - 1)
}

// Absolute cell range example: "$A$1:$C$5".
// A defined name's formula is required to use absolute references.
function getAbsoluteCellRange({ from, to }) {
	return getAbsoluteCellAddress(from) + ':' + getAbsoluteCellAddress(to)
}

function getAbsoluteCellAddress({ row, column }) {
	const [, columnLetter, rowNumber] = getCellAddress(row - 1, column - 1).match(CELL_ADDRESS_REG_EXP)
	return `$${columnLetter}$${rowNumber}`
}

const CELL_ADDRESS_REG_EXP = /^([A-Z]+)(\d+)$/

function getFilterDatabaseDefinedNamesXml(sheetsOptions) {
	let xml = ''

	let sheetIndex = 0
	for (const sheetOptions of sheetsOptions) {
		const { autoFilter, sheet } = sheetOptions
		if (autoFilter) {
			// `hidden="1"` is what Excel itself writes: this defined name is an implementation detail
			// rather than a named range a user is meant to see in the "Name Manager".
			xml += `<definedName name="_xlnm._FilterDatabase" localSheetId="${sheetIndex}" hidden="1">`
			xml += sanitizeTextContent(`${getSheetNameReference(sheet)}!${getAbsoluteCellRange(autoFilter)}`)
			xml += '</definedName>'
		}
		sheetIndex++
	}

	return xml
}

// A sheet name is always quoted in a defined name's formula.
// Quoting it unconditionally is valid even when it wouldn't strictly be required,
// and it saves this code from having to reimplement the rules of when it is.
// A single quote inside a sheet name is escaped by doubling it.
function getSheetNameReference(sheetName) {
	return `'${sheetName.replace(/'/g, "''")}'`
}
