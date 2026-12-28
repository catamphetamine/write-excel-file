import sanitizeTextContent from '../../xml/sanitizeTextContent.js'
import sanitizeAttributeValue from '../../xml/sanitizeAttributeValue.js'
import escapeXString from '../../xml/escapeXString.js'
import insertElementMarkupAccordingToOrderOfSiblings from '../../xml/insertElementMarkupAccordingToOrderOfSiblings.js'

import hasFill from '../helpers/hasFill.js'
import getFillXml from '../helpers/getFillXml.js'
import hasBorder from '../helpers/hasBorder.js'
import getBorderXml from '../helpers/getBorderXml.js'
import hasFont from '../helpers/hasFont.js'
import getFontXml from '../helpers/getFontXml.js'
import getCellAddress from '../helpers/getCellAddress.js'
import getXlsxColorForHexColor from '../helpers/getXlsxColorForHexColor.js'
import convertDateToSerialNumber from '../helpers/convertDateToSerialNumber.js'

export default {
	files: {
		transform: {
			'xl/worksheets/sheet{id}.xml': {
				// For some weird reason, Excel 2007 demands `<conditionalFormatting/>` element to go before `<drawing/>` element.
				// Because `<drawing/>` element is added before any of the `insert()`s of any features,
				// this feature has to use a `transform()` function instead of an `insert()` function.
				transform: (xml, sheetOptions, { sheetIndex, sheetId }) => {
					const { conditionalFormatting } = sheetOptions
					if (conditionalFormatting && conditionalFormatting.length > 0) {
						const conditionalFormattingRulesXml = getConditionalFormattingRulesXml(conditionalFormatting)
						return insertElementMarkupAccordingToOrderOfSiblings(
							xml,
							'xl/worksheets/sheet{id}.xml',
							'worksheet',
							conditionalFormattingRulesXml
						)
					}
					return xml
				}
			},

			'xl/styles.xml': {
				insert: (sheetsOptions) => {
					// Not all conditional formatting rules require creating a new style element.
					// For example, "Data Bars" don't require it.
					// Here, filters the conditional formatting rules to see which ones do require
					// creating a new style element. Then it creates the required style elements.
					const conditionalFormattingRulesWithStyleForSheets = sheetsOptions
						.map(sheetOptions => sheetOptions.conditionalFormatting)
						.filter(Boolean)
						.map(conditionalFormattingRulesForSheet => conditionalFormattingRulesForSheet.filter(rule => rule.style))
						.filter(conditionalFormattingRulesWithStyleForSheet => conditionalFormattingRulesWithStyleForSheet.length > 0)

					if (conditionalFormattingRulesWithStyleForSheets.length > 0) {
						return getConditionalFormattingStylesXml(conditionalFormattingRulesWithStyleForSheets)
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
			}
		} = conditionalFormattingRule

		// Cell range example: "A1:C5"
		const cellRange = getCellAddress(from.row - 1, from.column - 1) + ':' + getCellAddress(to.row - 1, to.column - 1)

		xml += `<conditionalFormatting sqref="${cellRange}">`

		// The priority attribute in conditional formatting XML is an integer value that must be a positive integer between 1 and the total number of conditional formatting rules on the worksheet.
		// * The value is defined by the W3C XML Schema int datatype.
		// * The valid range is dynamic, starting from 1 (highest priority) and ending at the total number of rules on that specific worksheet (lowest priority).
		// * Each priority value must be unique for all rules on the same worksheet. Changing the priority of one rule will automatically adjust the priorities of other rules to maintain uniqueness and order.
		// * A lower numeric value indicates a higher priority (e.g., priority 1 is the highest possible priority).
		const priority = i + 1

		// There're a lot of possible `type`s of a `<cfRule/>`.
		// The full list could be viewed by googling for "ST_CfType".

		xml += createConditionalFormattingRuleElement(conditionalFormattingRule, priority)

		xml += '</conditionalFormatting>'

		i++
	}

	return xml
}

function createConditionalFormattingRuleElement(conditionalFormattingRule, priority) {
	const {
		condition,
		dataBar,
		// The `dxfId` attribute in ".xlsx" (OpenXML) files is a zero-based integer index (0, 1, 2, ...)
		// referencing a specific differential format record (`<dxf>`) within the "styles.xml" file.
		dxfId
	} = conditionalFormattingRule

	// const dxfId = getConditionalFormattingRuleGlobalIndex({
	// 	conditionalFormattingRuleIndex: i,
	// 	conditionalFormattingRulesForSheets,
	// 	sheetIndex
	// })

	if (condition) {
		const {
			formula,
			operator,
			value,
			value2
		} = condition

		if (formula) {
			return `<cfRule type="expression" dxfId="${dxfId}" priority="${priority}">` +
					`<formula>${sanitizeTextContent(escapeXString(formula))}</formula>` +
				'</cfRule>'
		}

		if (operator) {
			return `<cfRule type="cellIs" operator="${getXlsxOperatorName(operator)}" dxfId="${dxfId}" priority="${priority}">` +
					`<formula>${sanitizeTextContent(escapeXString(formatValue(value)))}</formula>` +
					(getXlsxOperatorName(operator) === 'between'
						? `<formula>${sanitizeTextContent(escapeXString(formatValue(value2)))}</formula>`
						: ''
					) +
				'</cfRule>'
		}
	}

	// "Data Bar" support was originally submitted by Marco "Gatto" Boffo:
	// https://github.com/catamphetamine/write-excel-file/pull/20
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
		//
		const {
			color,
			showValue
		} = dataBar
		return `<cfRule type="dataBar" priority="${priority}">` +
				'<dataBar' + (showValue === false ? ' showValue="0"' : '') + '>' +
					'<cfvo type="min"/>' +
					'<cfvo type="max"/>' +
					`<color rgb="${sanitizeAttributeValue(getXlsxColorForHexColor(color))}"/>` +
				'</dataBar>' +
			'</cfRule>'
	}

	throw new Error(`Invalid conditional formatting rule:\n${JSON.stringify(conditionalFormattingRule, null, 2)}`)
}

function formatValue(value) {
	if (typeof value === 'string') {
		// A string literal in a formula is wrapped in double quotes,
		// and a double quote inside it is escaped by doubling it.
		return '"' + value.replace(/"/g, '""') + '"'
	}
	if (value instanceof Date) {
		// A date in a formula is its "serial" number, the same number
		// that a date cell holds.
		return String(convertDateToSerialNumber(value))
	}
	return String(value)
}

// function getConditionalFormattingRuleGlobalIndex({
// 	conditionalFormattingRuleIndex,
// 	conditionalFormattingRulesForSheetsRules,
// 	sheetIndex
// }) {
// 	let sheetRulesIndexOffset = 0
//
// 	let i = 0
// 	while (i < sheetIndex) {
// 		if (conditionalFormattingRulesForSheetsRules[i]) {
// 			sheetRulesIndexOffset += conditionalFormattingRulesForSheetsRules[i].length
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

function getConditionalFormattingStylesXml(conditionalFormattingRulesForSheets) {
	let totalConditionalFormattingRulesCount = 0

	for (const conditionalFormattingRulesForSheet of conditionalFormattingRulesForSheets) {
		if (conditionalFormattingRulesForSheet) {
			totalConditionalFormattingRulesCount += conditionalFormattingRulesForSheet.length
		}
	}

	let xml = ''

	xml += `<dxfs count="${totalConditionalFormattingRulesCount}">`

	for (const conditionalFormattingRulesForSheet of conditionalFormattingRulesForSheets) {
		if (conditionalFormattingRulesForSheet) {
			for (const conditionalFormattingRule of conditionalFormattingRulesForSheet) {
				const {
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
				} = conditionalFormattingRule.style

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
						throw new Error('Conditional formatting: `fontFamily` not allowed')
					}
					if (typeof fontSize === 'number') {
						throw new Error('Conditional formatting: `fontSize` not allowed')
					}
					xml += getFontXml(font, { conditionalFormatting: true })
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
					xml += getBorderXml(border, { conditionalFormatting: true })
				}

				xml += '</dxf>'
			}
		}
	}

	xml += '</dxfs>'

	return xml
}