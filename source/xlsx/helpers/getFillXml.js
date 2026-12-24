import sanitizeAttributeValue from '../../xml/sanitizeAttributeValue.js'
import getXlsxColorForHexColor from './getXlsxColorForHexColor.js'

import hasFill from './hasFill.js'

export default function getFillXml(fill, { conditionalFormatting } = {}) {
	const {
		backgroundColor,
		fillPatternStyle,
		fillPatternColor
	} = fill

	const isSolidFill = !fillPatternStyle || fillPatternStyle === 'solid'

	if (!hasFill(fill)) {
		return '<fill>' + '<patternFill patternType="none"/>' + '</fill>'
	}

	let xml = '<fill>'

	// In XLSX, a background could be one of two types:
	//
	// * Some background color
	//   * `<patternFill patternType="solid"/>`
	//   * `<fgColor rgb="..."/>` — extremely weirdly, "background color" is specified as "foreground color" in XLSX standard.
	//   * `<bgColor indexed="64"/>` — just ignore this extremely weird mandatory element in XLSX standard.
	// * Some background color + Some pattern over it
	//   * `<patternFill patternType="...something-other-than-solid..."/>`
	//   * `<fgColor rgb="..."/>` — Pattern color
	//   * `<bgColor rgb="..."/>` — Background color
	//
	// As weird as it is, it gets more weird when it comes to "conditional formatting":
	// for some weird reason, it doesn't work same way in case of "conditional formatting".
	// Specifically, `<bgColor indexed="64"/>` should not be used and instead it should specify
	// `<bgColor rgb="..."/>` same as `<fgColor rgb="..."/>`.

	xml += `<patternFill patternType="${isSolidFill ? 'solid' : fillPatternStyle}">`
	if (isSolidFill) {
		const colorAttribute = getColorAttribute(backgroundColor || fillPatternColor)
		xml += `<fgColor ${colorAttribute}/>`
		xml += `<bgColor ${conditionalFormatting ? colorAttribute : 'indexed="64"'}/>`
	} else {
		// When one of the colors is not specified, Excel uses its default color.
		if (fillPatternColor) {
			xml += `<fgColor ${getColorAttribute(fillPatternColor)}/>`
		}
		if (backgroundColor) {
			xml += `<bgColor ${getColorAttribute(backgroundColor)}/>`
		}
	}
	xml += '</patternFill>'

	// Close the `<fill>` element.
	xml += '</fill>'

	// Return the XML.
	return xml
}

function getColorAttribute(color) {
	return `rgb="${sanitizeAttributeValue(getXlsxColorForHexColor(color))}"`
}
