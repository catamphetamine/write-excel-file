import escapeXmlSpecialCharacters from './escapeXmlSpecialCharacters.js'
import removeInvalidXmlCharacters from './removeInvalidXmlCharacters.js'
import escapeSubstringsThatLookLikeEscapedStrings from './escapeSubstringsThatLookLikeEscapedStrings.js'
// import escapeString from './escapeString.js'

/**
 * Removes invalid characters and escapes "speciaL" characters in an XML attribute's value.
 * @param {string} attributeValue
 * @param {object} [options]
 * @param {boolean} [options.xstring] — Pass `false` when the attribute isn't of the `ST_Xstring` type, for example, the `Target` of a `<Relationship/>`, which is an `xsd:anyURI`. Such values aren't decoded by `.xlsx` file readers, so "_xHHHH_" substrings in them shouldn't be escaped.
 * @returns {string}
 */
export default function sanitizeAttributeValue(attributeValue, { xstring = true } = {}) {
	if (typeof attributeValue !== 'string') {
		throw new TypeError('Argument must be a string')
	}

	// Remove characters that're "illegal" in XML 1.0.
	// Instead of removing "illegal" XML characters,
	// it could escape those using `_xHHHH_` encoding.
	// See `escapeString.js` file for more info.
	// It seems simpler to just remove "illegal" XML characters
	// rather than to escape them because those characters are invisible anyway.
	// Also, just removing such "illegal" characters is faster than attempting to escape strings:
	// the total time to generate an `.xlsx` file grows by 10% when using `escapeString()` function.
	attributeValue = removeInvalidXmlCharacters(attributeValue)

	// // Escape characters that're "illegal" in XML 1.0.
	// // This type of escaping is specific to `.xlsx` files
	// // and should not be used for any other kind of files,
	// // i.e. outside the scope of this project.
	// attributeValue = escapeString(attributeValue)

	// Fix a bug when "_xHHHH_" string is output as is,
	// resulting in an `.xlsx` file reader to incorrectly interpret it
	// as if it was an escaped character.
	// The fix is to just escape the leading "_" character.
	// https://github.com/catamphetamine/write-excel-file/pull/26
	if (xstring) {
		attributeValue = escapeSubstringsThatLookLikeEscapedStrings(attributeValue)
	}

	// Escape "special" characters.
	return escapeXmlSpecialCharacters(attributeValue, { isAttributeValue: true })
}