// This file was originally submitted by Marco "Gatto" Boffo:
// https://github.com/catamphetamine/write-excel-file/pull/19

import insertElementMarkupAccordingToOrderOfSiblings from '../../xml/insertElementMarkupAccordingToOrderOfSiblings.js'
import sanitizeTextContent from '../../xml/sanitizeTextContent.js'
import escapeXString from '../../xml/escapeXString.js'
import findElement from '../../xml/findElement.js'
import appendMarkupInsideElement from '../../xml/appendMarkupInsideElement.js'

import getCellAddress from '../helpers/getCellAddress.js'

import isColumnsForMapping from '../../mapObjectsToDataRows/isColumnsForMapping.js'

export default {
	files: {
		transform: {
			'xl/worksheets/sheet{id}.xml': {
				transform: (xml, sheetOptions, { sheetIndex }) => {
					const { autoFilter } = sheetOptions
					if (autoFilter) {
						return insertElementMarkupAccordingToOrderOfSiblings(
							xml,
							'xl/worksheets/sheet{id}.xml',
							'worksheet',
							`<autoFilter ref="${getAutoFilterCellRange(autoFilter, sheetOptions, false)}"/>`
						)
					}
					return xml
				}
			},

			'xl/workbook.xml': {
				needsRowCounts: true,

				transform: (xml, sheetsOptions) => {
					// Along with the `<autoFilter/>` element in a sheet, Excel also writes a hidden
					// `_xlnm._FilterDatabase` defined name pointing at the same cell range.
					// The filter does appear without it, but Excel uses that defined name to remember
					// which range a filter applies to, so omitting it makes "Reapply" and "Clear"
					// misbehave on a re-saved file. Overall, adding this `<definedName/>` is considered
					// best practice when implementing an `.xlsx` file writer. Older Excel Versions —
					// Excel 2010 and 2013 — can hang or crash when a user tries to sort data using
					// an auto-filter if `_xlnm._FilterDatabase` is missing. LibreOffice also relies
					// on this defined name to properly initialize and operate auto-filters on imported `.xlsx` files.
					const autoFilterDefinedNamesXml = getDefinedNamesXmlForAutoFilter(sheetsOptions)
					if (autoFilterDefinedNamesXml) {
						// `xl/workbook.xml` always contains a `<definedNames/>` element,
						// but it is written as a self-closing tag when there're no defined names.
						const definedNamesElement = findElement(xml, 'definedNames')
						if (definedNamesElement) {
							// Preserve any defined names that could have been added by another feature.
							return appendMarkupInsideElement(xml, definedNamesElement, autoFilterDefinedNamesXml)
						}
						return insertElementMarkupAccordingToOrderOfSiblings(
							xml,
							'xl/workbook.xml',
							'workbook',
							`<definedNames>${autoFilterDefinedNamesXml}</definedNames>`
						)
					}
					return xml
				}
			}
		}
	}
}

function normalizeAutoFilterOptions(autoFilter, sheetOptions) {
	if (autoFilter === true) {
		return {
			from: {
				row: 1,
				column: 1
			},
			// It should fall back to `1` when there're no rows or columns.
			// Otherwise, the cell address can't be generated.
			to: {
				row: getRowCount(sheetOptions) || 1,
				column: getColumnCountInHeaderRow(sheetOptions) || 1
			}
		}
	}
	return autoFilter
}

function getRowCount(sheetOptions) {
	const { rowCount } = sheetOptions
	if (isNaN(rowCount)) {
		throw new Error('Row count unknown')
	}
	return rowCount
}

function getColumnCountInHeaderRow(sheetOptions) {
	// If the input is going to be an array of JSON objects then the columns count
	// in the header row can be derived from the `columns` option.
	if (sheetOptions.columns && isColumnsForMapping(sheetOptions.columns)) {
		return sheetOptions.columns.length
	}
	// If the input is going to be an array of data rows then the columns count
	// in the header row could be derived by looking at the length of each data row.
	// Here it doesn't do that because it doesn't have access to the data rows.
	throw new Error('Column count unknown')
}

function getDefinedNamesXmlForAutoFilter(sheetsOptions) {
	let xml = ''

	let sheetIndex = 0
	for (const sheetOptions of sheetsOptions) {
		const { autoFilter, sheet } = sheetOptions
		if (autoFilter) {
			// Microsoft Excel itself adds a `hidden="1"` attribute here, because this defined name is an
			// implementation detail rather than a named range a user is meant to see in the "Name Manager".
			xml += `<definedName name="_xlnm._FilterDatabase" localSheetId="${sheetIndex}" hidden="1">`
			// A sheet name is always quoted in a defined name's formula.
			// Quoting it unconditionally is valid even when it wouldn't strictly be required,
			// and it saves this code from having to reimplement the rules of when it is.
			// A single quote inside a sheet name is escaped by doubling it.
			xml += sanitizeTextContent(escapeXString(`'${sheet.replace(/'/g, "''")}'!${getAutoFilterCellRange(autoFilter, sheetOptions, true)}`))
			xml += '</definedName>'
		}
		sheetIndex++
	}

	return xml
}

// Returns a range of cells for the "AutoFilter".
// By default, it returns a range with "relative cell references".
// Pass `true` as the second argument to return a range with "absolute cell references".
function getAutoFilterCellRange(autoFilter, sheetOptions, useAbsoluteReferences) {
	autoFilter = normalizeAutoFilterOptions(autoFilter, sheetOptions)
	const fromCell = getCellAddress(autoFilter.from.row - 1, autoFilter.from.column - 1, useAbsoluteReferences, useAbsoluteReferences)
	const toCell = getCellAddress(autoFilter.to.row - 1, autoFilter.to.column - 1, useAbsoluteReferences, useAbsoluteReferences)
	return fromCell + ':' + toCell
}