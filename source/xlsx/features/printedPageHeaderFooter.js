// This file was originally submitted by Arthur Duarte:
// https://gitlab.com/catamphetamine/write-excel-file/-/merge_requests/11

import isObject from '../helpers/isObject.js'

import escapeXString from '../../xml/escapeXString.js'
import findElement from '../../xml/findElement.js'
import replaceElement from '../../xml/replaceElement.js'
import sanitizeTextContent from '../../xml/sanitizeTextContent.js'
import insertElementMarkupAccordingToOrderOfSiblings from '../../xml/insertElementMarkupAccordingToOrderOfSiblings.js'

// A print header and a print footer are the text that a spreadsheet application repeats
// at the top and at the bottom of every printed page.
//
// In the file format, those are the `oddHeader` and `oddFooter` child elements
// of the `<headerFooter/>` element of a worksheet. Their text content is a string
// made of the section codes `&L` (left), `&C` (center) and `&R` (right),
// each followed by the text of that section.
//
// This feature is text only: an image in a header requires a separate VML drawing
// (`legacyDrawingHF`), which is out of scope.

const HEADER_FOOTER_SECTIONS = [
	['left', '&L'],
	['center', '&C'],
	['right', '&R']
]

const SHEET_OPTION_NAME_TO_TAG_NAME = {
	printedPageHeader: 'oddHeader',
	printedPageFooter: 'oddFooter'
}

// The 255-character limit is set by the specification.
const STRING_MAX_LENGTH = 255

// The "formatting codes" that may appear inside the text of a section:
// the fields, the on/off switches for text style, the font size, the font name, the text color,
// and `&&` for a literal ampersand.
//
// The `//y` at the end of this reg exp means that this reg exp should only be matched against
// after setting a `.lastIndex` property of it to the index of the next `&` in the examined string.
// It will start matching from the `&` at the `.lastIndex`, and will tell if that specific `&`
// is a start of a valid "formatting code" or not. After that, `.lastIndex` should be set to the
// position of the next `&` character in the string, if any, an the cycle repeats, until
// there're no more unchecked `&` characters left in the string.
//
const FORMATTING_CODE_REG_EXP = /&(?:&|[PNDTFAZBIUESXY]|\d{1,3}|"[^"]*"|K[0-9A-Fa-f]{6})/y

export default {
	files: {
		transform: {
			'xl/worksheets/sheet{id}.xml': {
				transform: (xml, sheetOptions) => {
					const elements = []
					for (const optionName of Object.keys(SHEET_OPTION_NAME_TO_TAG_NAME)) {
						const headerOrFooter = sheetOptions[optionName]
						if (headerOrFooter) {
							const combinedString = combineHeaderFooterSectionsIntoOneString(headerOrFooter)
							if (combinedString) {
								const tagName = SHEET_OPTION_NAME_TO_TAG_NAME[optionName]
								elements.push(`<${tagName}>${sanitizeTextContent(escapeXString(combinedString))}</${tagName}>`)
							}
						}
					}

					// If no header or footer is specified, don't insert any XML.
					if (!elements.length) {
						return xml
					}

					const headerFooterXml = `<headerFooter>${elements.join('')}</headerFooter>`

					// If a `<headerFooter/>` element already exists, overwrite it.
					const headerFooterElement = findElement(xml, 'headerFooter')
					if (headerFooterElement) {
						return replaceElement(xml, headerFooterElement, headerFooterXml)
					}

					// A `<headerFooter/>` element doesn't exist — insert it.
					return insertElementMarkupAccordingToOrderOfSiblings(
						xml,
						'xl/worksheets/sheet{id}.xml',
						'worksheet',
						headerFooterXml
					)
				}
			}
		}
	}
}

// Builds an `oddHeader` or `oddFooter` string (`&L...&C...&R...`)
// from the `left`, `center` and `right` texts.
// Returns `undefined` when all sections are empty.
function combineHeaderFooterSectionsIntoOneString(headerFooter) {
	if (!isObject(headerFooter)) {
		throw new TypeError(`${ERROR_MESSAGE_PREFIX}expected object: ${headerFooter}`)
	}

	let combinedString = ''
	for (const [headerFooterSectionPropertyName, code] of HEADER_FOOTER_SECTIONS) {
		const string = headerFooter[headerFooterSectionPropertyName]
		if (string) {
			validateString(string)
			combinedString += `${code}${string}`
		}
	}

	if (combinedString.length > STRING_MAX_LENGTH) {
		throw new Error(`${ERROR_MESSAGE_PREFIX}too long: ${combinedString}`)
	}

	return combinedString
}

// A lone `&` followed by a letter is a code, so "R&D" would silently become "R" plus the date.
// To avoid producing a wrong header or footer, an `&` that doesn't start a known code
// results in an error. A literal ampersand should be written as `&&`.
function validateString(string) {
	for (let i = 0; i < string.length; i++) {
		if (string[i] !== '&') {
			continue
		}
		FORMATTING_CODE_REG_EXP.lastIndex = i
		const code = FORMATTING_CODE_REG_EXP.exec(string)
		if (code) {
			// Skip the formatting code, including when it's "&&" for a literal ampersand.
			i += code[0].length - 1
			continue
		}
		const char = string[i + 1]
		if (char === 'L' || char === 'C' || char === 'R') {
			throw new Error(`${ERROR_MESSAGE_PREFIX}"&${char}" not allowed. Use \`left\`, \`center\` and \`right\` properties instead`)
		}
		if (char === 'G') {
			throw new Error(`${ERROR_MESSAGE_PREFIX}"&G" (picture) not supported`)
		}
		throw new Error(`${ERROR_MESSAGE_PREFIX}"&" at position ${i} is not a valid code. Use "&&" for an ampersand`)
	}
}

const ERROR_MESSAGE_PREFIX = 'Printed-page header/footer: '