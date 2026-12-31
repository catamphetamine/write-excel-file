// A surrogate pair is matched first and kept as is,
// so that any other surrogate that is matched is an unpaired one.
// (A lookbehind would also work but it isn't supported in older Safari.)
const INVALID_CHARACTERS = /[\uD800-\uDBFF][\uDC00-\uDFFF]|[\0-\x08\x0B\f\x0E-\x1F\uD800-\uDFFF\uFFFD\uFFFE\uFFFF]/g
const DISCOURAGED_CHARACTERS = new RegExp('([\\x7F-\\x84]|[\\x86-\\x9F]|[\\uFDD0-\\uFDEF]|(?:\\uD83F[\\uDFFE\\uDFFF])|(?:\\uD87F[\\uDFFE\\uDFFF])|(?:\\uD8BF[\\uDFFE\\uDFFF])|(?:\\uD8FF[\\uDFFE\\uDFFF])|(?:\\uD93F[\\uDFFE\\uDFFF])|(?:\\uD97F[\\uDFFE\\uDFFF])|(?:\\uD9BF[\\uDFFE\\uDFFF])|(?:\\uD9FF[\\uDFFE\\uDFFF])|(?:\\uDA3F[\\uDFFE\\uDFFF])|(?:\\uDA7F[\\uDFFE\\uDFFF])|(?:\\uDABF[\\uDFFE\\uDFFF])|(?:\\uDAFF[\\uDFFE\\uDFFF])|(?:\\uDB3F[\\uDFFE\\uDFFF])|(?:\\uDB7F[\\uDFFE\\uDFFF])|(?:\\uDBBF[\\uDFFE\\uDFFF])|(?:\\uDBFF[\\uDFFE\\uDFFF]))', 'g')

// Matches any character that one of the two regular expressions above could match a part of.
// Most strings don't have any, and checking for that once is faster than running both replacements.
const POTENTIALLY_REMOVED_CHARACTER = /[\0-\x08\x0B\f\x0E-\x1F\x7F-\x84\x86-\x9F\uD800-\uDFFF\uFDD0-\uFDEF\uFFFD-\uFFFF]/

/**
 * Removes "invalid" or "discouraged" XML characters from a string.
 * "Invalid" characters are "C0 control characters" or "surrogate blocks" ("non-characters" and "surrogate pairs").
 * "Discouraged" characters are the ones that're officially discouraged from use in XML documents by the XML specification.
 * @param {string} string - a string containing potentially invalid XML characters (non-UTF8 characters, STX, EOX etc)
 * @return {string} a sanitized string stripped of invalid (and by default also discouraged) XML characters
 */
export default function removeInvalidXmlCharacters(string) {
	if (!POTENTIALLY_REMOVED_CHARACTER.test(string)) {
		return string
	}

	// Remove everything forbidden by XML 1.0 specification,
	// plus the unicode replacement character U+FFFD.
	string = string.replace(INVALID_CHARACTERS, (match) => match.length === 2 ? match : '')

	// Remove everything discouraged by XML 1.0 specification.
	// I.e. strictly speaking, these characters are still valid
	// but also officially discouraged from use in XML documents.
	string = string.replace(DISCOURAGED_CHARACTERS, '')

	return string
}