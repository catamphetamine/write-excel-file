import sanitizeAttributeName from './sanitizeAttributeName.js'
import sanitizeAttributeValue from './sanitizeAttributeValue.js'

/**
 * Converts an object with XML attribute values to a string.
 * Examples:
 * { a: 'b', c: 'd' } → ' a="b" c="d"'
 * {} → ''
 * @param {object} attributes
 * @param {string} [tagName]
 * @returns {string}
 */
export default function getAttributesString(attributes, tagName) {
	return Object.keys(attributes)
		.map(name => `${sanitizeAttributeName(name)}="${sanitizeAttributeValue(String(attributes[name]), { xstring: !isUriAttribute(tagName, name) })}"`)
		.reduce((combined, part) => combined + ' ' + part, '')
}

// A `<Relationship/>`'s `Target` is an `xsd:anyURI` rather than an `ST_Xstring`,
// so "_xHHHH_" substrings in it are not decoded by `.xlsx` file readers.
// For example, escaping "_x0041_" in a hyperlink's URL would make it link to a different URL.
function isUriAttribute(tagName, attributeName) {
	return tagName === 'Relationship' && attributeName === 'Target'
}