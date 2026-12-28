import sanitizeAttributeValue from '../../xml/sanitizeAttributeValue.js'
import getXlsxColorForHexColor from './getXlsxColorForHexColor.js'

export default function getBorderXml({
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
}, { conditionalFormatting } = {}) {
	const left = {
		style: leftBorderStyle || borderStyle,
		color: leftBorderColor || borderColor
	}

	const right = {
		style: rightBorderStyle || borderStyle,
		color: rightBorderColor || borderColor
	}

	const top = {
		style: topBorderStyle || borderStyle,
		color: topBorderColor || borderColor
	}

	const bottom = {
		style: bottomBorderStyle || borderStyle,
		color: bottomBorderColor || borderColor
	}

	let xml = '<border>'
	xml += getSideBorderXml('left', left, { conditionalFormatting })
	xml += getSideBorderXml('right', right, { conditionalFormatting })
	xml += getSideBorderXml('top', top, { conditionalFormatting })
	xml += getSideBorderXml('bottom', bottom, { conditionalFormatting })
	if (!conditionalFormatting) {
		xml += '<diagonal/>'
	}
	xml += '</border>'

	return xml
}

function getSideBorderXml(side, { style, color }, { conditionalFormatting }) {
	// In case of "conditional formatting", an empty element would remove
	// the border that the matching cells already have on that side.
	if (conditionalFormatting && !style && !color) {
		return ''
	}
	if (color && !style) {
		style = 'thin'
	}
	const hasChildren = Boolean(color)
	return `<${side}` +
		(style ? ` style="${sanitizeAttributeValue(style)}"` : '') +
		(hasChildren ? '>' : '/>') +
		(color ? `<color rgb="${sanitizeAttributeValue(getXlsxColorForHexColor(color))}"/>` : '') +
		(hasChildren ? `</${side}>` : '')
}