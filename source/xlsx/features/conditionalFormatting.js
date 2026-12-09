import sanitizeTextContent from '../../xml/sanitizeTextContent.js'
import insertElementMarkupAccordingToOrderOfSiblings from '../../xml/insertElementMarkupAccordingToOrderOfSiblings.js'

import hasFill from '../helpers/hasFill.js'
import getFillXml from '../helpers/getFillXml.js'
import hasBorder from '../helpers/hasBorder.js'
import getBorderXml from '../helpers/getBorderXml.js'
import hasFont from '../helpers/hasFont.js'
import getFontXml from '../helpers/getFontXml.js'
import getCellAddress from '../helpers/getCellAddress.js'
import getOrderOfSiblings from '../helpers/getOrderOfSiblings.js'
import getXlsxColorForHexColor from '../helpers/getXlsxColorForHexColor.js'
import sanitizeAttributeValue from '../../xml/sanitizeAttributeValue.js'
import isDataBarConditionalFormattingRule from '../helpers/isDataBarConditionalFormattingRule.js'

export default {
	files: {
		transform: {
			'xl/worksheets/sheet{id}.xml': {
				// For some weird reason, Excel 2007 demands `<conditionalFormatting/>` element to go before `<drawing/>` element.
				// Because `<drawing/>` element is added before any of the `insert()`s of any features,
				// this feature has to use a `transform()` function instead of an `insert()` function.
				transform: (xml, sheetOptions, { sheetIndex, sheetId }) => {
					const { conditionalFormatting } = sheetOptions
					if (conditionalFormatting) {
						const conditionalFormattingRulesXml = getConditionalFormattingRulesXml(conditionalFormatting)
						return insertElementMarkupAccordingToOrderOfSiblings(
							xml,
							conditionalFormattingRulesXml,
							getOrderOfSiblings('xl/worksheets/sheet{id}.xml', 'worksheet'),
							'worksheet'
						)
					}
					return xml
				}
			},

			'xl/styles.xml': {
				insert: (sheetsOptions) => {
					// "Data bar" rules don't have a `style`, so they don't produce a `<dxf/>` element.
					// A sheet whose rules are all "data bar" ones contributes nothing here.
					const sheetsConditionalFormatting = sheetsOptions.map(sheetOptions => (
						sheetOptions.conditionalFormatting &&
						sheetOptions.conditionalFormatting.filter((rule) => !isDataBarConditionalFormattingRule(rule))
					))
					if (sheetsConditionalFormatting.some((rules) => rules && rules.length > 0)) {
						return getConditionalFormattingStylesXml(sheetsConditionalFormatting)
					}
				}
			}
		}
	}
}

function getConditionalFormattingRulesXml(conditionalFormattingRules) {
	let xml = ''

	let i = 0
	for (const conditionalFormattingRule of conditionalFormattingRules) {
		const {
			cellRange: {
				from,
				to
			},
			// A "data bar" rule has a `dataBar` property instead of a `condition` one.
			condition,
			dataBar
		} = conditionalFormattingRule

		const {
			formula,
			operator,
			value,
			value2
		} = condition || NO_CONDITION

		// Cell range example: "A1:C5"
		const cellRange = getCellAddress(from.row - 1, from.column - 1) + ':' + getCellAddress(to.row - 1, to.column - 1)

		xml += `<conditionalFormatting sqref="${cellRange}">`

		// The priority attribute in conditional formatting XML is an integer value that must be a positive integer between 1 and the total number of conditional formatting rules on the worksheet.
		// * The value is defined by the W3C XML Schema int datatype.
		// * The valid range is dynamic, starting from 1 (highest priority) and ending at the total number of rules on that specific worksheet (lowest priority).
		// * Each priority value must be unique for all rules on the same worksheet. Changing the priority of one rule will automatically adjust the priorities of other rules to maintain uniqueness and order.
		// * A lower numeric value indicates a higher priority (e.g., priority 1 is the highest possible priority).
		const priority = i + 1

		// The `dxfId` attribute in ".xlsx" (OpenXML) files is a zero-based integer index (0, 1, 2, ...)
		// referencing a specific differential format record (`<dxf>`) within the "styles.xml" file.
		//
		const dxfId = conditionalFormattingRule._globalIndex
		//
		// const dxfId = getConditionalFormattingRuleGlobalIndex({
		// 	conditionalFormattingRuleIndex: i,
		// 	sheetsConditionalFormatting,
		// 	sheetIndex
		// })

		// There're a lot of possible `type`s of a `<cfRule/>`.
		// The full list could be viewed by googling for "ST_CfType".

		if (dataBar) {
			// A "data bar" rule draws a bar inside each cell of the range,
			// with the length of the bar being proportional to the cell's value.
			// It doesn't restyle the cell, so it doesn't have a `dxfId` attribute.
			//
			// `<cfvo/>` stands for "conditional format value object": the two of them
			// define which value maps to an empty bar and which one maps to a full bar.
			// `"min"` and `"max"` mean "the smallest / largest value in the range",
			// which is what Excel itself defaults to when a user adds a data bar.
			//
			// This is the original ("2007") flavor of a data bar rather than the extended
			// ("2010") one that adds gradients, borders and negative-value bars.
			// The extended flavor lives in an `<extLst/>` element and requires generating
			// a GUID for every rule, so it's not implemented here.
			if (!dataBar.color) {
				throw new Error(`A "data bar" conditional formatting rule requires a \`color\`:\n${JSON.stringify(conditionalFormattingRule, null, 2)}`)
			}
			xml += `<cfRule type="dataBar" priority="${priority}">`
			xml += '<dataBar'
			if (dataBar.showValue === false) {
				xml += ' showValue="0"'
			}
			xml += '>'
			xml += '<cfvo type="min"/>'
			xml += '<cfvo type="max"/>'
			xml += `<color rgb="${sanitizeAttributeValue(getXlsxColorForHexColor(dataBar.color))}"/>`
			xml += '</dataBar>'
			xml += '</cfRule>'
		} else if (formula) {
			xml += `<cfRule type="expression" dxfId="${dxfId}" priority="${priority}">`
			xml += `<formula>${sanitizeTextContent(formula)}</formula>`
			xml += '</cfRule>'
		} else if (operator) {
			xml += `<cfRule type="cellIs" operator="${getXlsxOperatorName(operator)}" dxfId="${dxfId}" priority="${priority}">`
			xml += `<formula>${sanitizeTextContent(formatValue(value))}</formula>`
			if (getXlsxOperatorName(operator) === 'between') {
				xml += `<formula>${sanitizeTextContent(formatValue(value2))}</formula>`
			}
			xml += '</cfRule>'
		} else {
			throw new Error(`Invalid conditional formatting rule:\n${JSON.stringify(conditionalFormattingRule, null, 2)}`)
		}

		xml += '</conditionalFormatting>'

		i++
	}

	return xml
}

const NO_CONDITION = {}

function formatValue(value) {
	if (typeof value === 'string') {
		return '"' + value + '"'
	}
	return String(value)
}

// function getConditionalFormattingRuleGlobalIndex({
// 	conditionalFormattingRuleIndex,
// 	sheetsConditionalFormattingRules,
// 	sheetIndex
// }) {
// 	let sheetRulesIndexOffset = 0
//
// 	let i = 0
// 	while (i < sheetIndex) {
// 		if (sheetsConditionalFormattingRules[i]) {
// 			sheetRulesIndexOffset += sheetsConditionalFormattingRules[i].length
// 		}
// 		i++
// 	}
//
// 	return sheetRulesIndexOffset + conditionalFormattingRuleIndex
// }

function getXlsxOperatorName(operator) {
	switch (operator) {
		case '<':
			return 'lessThan'
		case '>':
			return 'greaterThan'
		case '<=':
			return 'lessThanOrEqual'
		case '>=':
			return 'greaterThanOrEqual'
		case '=':
			return 'equal'
		case '!=':
			return 'notEqual'
		case '...':
			return 'between'
		default:
			throw new Error(`Unknown conditional formatting operator: ${operator}`)
	}
}

function getConditionalFormattingStylesXml(sheetsConditionalFormatting) {
	let totalConditionalFormattingRulesCount = 0

	for (const conditionalFormattingOfSheet of sheetsConditionalFormatting) {
		if (conditionalFormattingOfSheet) {
			totalConditionalFormattingRulesCount += conditionalFormattingOfSheet.length
		}
	}

	let xml = ''

	xml += `<dxfs count="${totalConditionalFormattingRulesCount}">`

	for (const conditionalFormattingOfSheet of sheetsConditionalFormatting) {
		if (conditionalFormattingOfSheet) {
			for (const conditionalFormattingRule of conditionalFormattingOfSheet) {
				const {
					style: {
						fontFamily,
						fontSize,
						fontWeight,
						fontStyle,
						textDecoration,
						textColor,
						backgroundColor,
						fillPatternStyle,
						fillPatternColor,
						borderColor,
						borderStyle,
						leftBorderColor,
						leftBorderStyle,
						rightBorderColor,
						rightBorderStyle,
						topBorderColor,
						topBorderStyle,
						bottomBorderColor,
						bottomBorderStyle
					}
				} = conditionalFormattingRule

				xml += '<dxf>'

				const font = {
					fontFamily,
					fontSize,
					fontWeight,
					fontStyle,
					textDecoration,
					textColor
				}

				if (hasFont(font)) {
					// It seems that the "conditional formatting" feature in the XLSX specification
					// doesn't support setting custom `fontFamily` or `fontSize` for some weird reason.
					// https://github.com/catamphetamine/write-excel-file/pull/10#issuecomment-3960778016
					if (fontFamily) {
						throw new Error('Conditional formatting can\'t be used to override font family')
					}
					if (typeof fontSize === 'number') {
						throw new Error('Conditional formatting can\'t be used to override font size')
					}
					xml += getFontXml(font)
				}

				const fill = {
					backgroundColor,
					fillPatternStyle,
					fillPatternColor
				}

				if (hasFill(fill)) {
					xml += getFillXml(fill, { conditionalFormatting: true })
				}

				const border = {
					borderColor,
					borderStyle,
					leftBorderColor,
					leftBorderStyle,
					rightBorderColor,
					rightBorderStyle,
					topBorderColor,
					topBorderStyle,
					bottomBorderColor,
					bottomBorderStyle
				}

				if (hasBorder(border)) {
					xml += getBorderXml(border)
				}

				xml += '</dxf>'
			}
		}
	}

	xml += '</dxfs>'

	return xml
}