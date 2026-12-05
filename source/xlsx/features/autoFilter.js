import insertElementMarkupAccordingToOrderOfSiblings from '../../xml/insertElementMarkupAccordingToOrderOfSiblings.js'

import getCellAddress from '../helpers/getCellAddress.js'

export default function(sheetsData) {
	return {
		files: {
			transform: {
				'xl/worksheets/sheet{id}.xml': {
					transform: (xml, sheetOptions, { sheetIndex }) => {
						let { autoFilter } = sheetOptions
						if (autoFilter) {
							if (autoFilter === true) {
								autoFilter = getAutoFilterOptions(sheetsData[sheetIndex], sheetOptions)
							}
							const fromCell = getCellAddress(autoFilter.row - 1, autoFilter.columns[0] - 1)
							const toCell = getCellAddress(autoFilter.row - 1, autoFilter.columns[1] - 1)
							return insertElementMarkupAccordingToOrderOfSiblings(
								xml,
								'xl/worksheets/sheet{id}.xml',
								'worksheet',
								`<autoFilter ref="${fromCell}:${toCell}"/>`
							)
						}
						return xml
					}
				}
			}
		}
	}
}

function getAutoFilterOptions(sheetData, sheetOptions) {
	// `sheetOptions.columns` aren't required to be specified.
	// When specified, they aren't required to include all the columns.
	// Because of that `sheetData` is used to determine the count of columns.
	//
	// if (!sheetOptions.columns) {
	// 	return
	// }
	// return { row: 1, columns: [1, sheetOptions.columns.length] }
	//
	if (sheetData.length === 0 || sheetData[0].length === 0) {
		return undefined
	}
	return { row: 1, columns: [1, sheetData[0].length] }
}