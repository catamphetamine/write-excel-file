// This "total" kind of escaping `ST_Xstring`s is not currently used.
// Instead, it uses a simpler approach of just escaping any `_xHHHH_` substrings
// so that they're not confused with real `_xHHHH_` escape sequences, and then
// it simply drops any characters that're "illegal" in XML 1.0 because those
// don't carry any semantic meaning anyway. Such approach is simpler and slightly faster.

/**
 * Encodes "illegal characters" using `_xHHHH_` escape sequences of the `ST_Xstring`
 * ("Escaped String") type (ECMA-376 Part 1, §22.9.2.19). Such escaping mechanism
 * was invented in the original XLSX specification in order to represent characters
 * that're officially considered "illegal" in the XML 1.0 specification.
 *
 * One might ask: "For those characters, why not simply use XML's own escaping mechanism?".
 * I.e. why not simply encode illegal characters as "&#xHHHH;"? The answer is: the XML 1.0 specification
 * doesn't allow using the entire character range `0000`...`HHHH` even when escaping characters via "&#xHHHH;".
 * Specifically, it doesn't allow "control characters" such as "carriage return" or "backspace"
 * be encoded that way. For example, "&#x0008;" character sequence (backspace) is illegal in XML 1.0.
 * Later, XML 1.1 fixed this by allowing any character sequence except for "&#x0000;". But despite
 * the specification change, XML 1.1 is rarely supported by modern parsers, browsers, and web services.
 * Relying on it usually breaks interoperability, and the XLSX specification is based on XML 1.0 anyway.
 *
 * So in XLSX specification, illegal XML characters are written as `_x` + 4 hexadecimal digits + `_`.
 * And when there's a legitimate subtring "_xHHHH_" that shouldn't be confused with an escaped character,
 * it is written as `_x005F_xHHHH_`, i.e. with its leading "_" character escaped, and the rest characters
 * left untouched.
 *
 * When decoding an "_xHHHH_" substrings in a string, matches are replaced left to right and don't overlap,
 * so `_x005F_x0041_` is decoded as "_x0041_" and not as "_A".
 *
 * @param {string} string
 * @returns {string}
 */
export default function escapeString(string) {
	// First, escape existing literal "_xHHHH_" patterns so that Excel doesn't unescape them.
	// The regular expression matches a "_" followed by an "x" and 4 hex digits, followed by a "_".
	//
	// `str.replace(regex, ...)` automatically resets `lastIndex` to `0`
	// at the start and end of execution when the /g flag is present.
	// This means that this /.../g regular expression could be extracted into a global constant.
	// But also, modern javascript engines automatically extract "static regex literals"
	// into a global variable under the hood, so extracting it into a global variable manually
	// would result in virtually zero performance gain, according to an AI agent:
	// "Moving a regex literal outside a function only saves the microscopic cost
	//  of allocating a lightweight wrapper object around the cached regex.
	//  In real-world applications, this saves nanoseconds per call and produces
	//  no measurable performance difference."
	//
	return string
		.replace(/_x([0-9A-Fa-f]{4})_/g, '_x005F_x$1_')
		//
		// Now, encode any illegal XML 1.0 characters.
		//
		// This regular expression matches all characters that're illegal in XML 1.0.
		//
		// It's easier to define by considering the entire UTF-8 character range
		// and then extracting certain "allowed" sub-ranges from it:
		//
		// * Excluded: `x0000`...`x0008`
		// * `x0009` — \t
		// * `x000A` — \n
		// * Excluded: `x000B`...`x000C`
		// * `x000D` — \r
		// * Excluded: `x000E`...`x001F`
		// * `x0020`...`xD7FF`
		//   * `x0020`...`x08FF` — Basic Latin (ASCII), Cyrillic, Greek, Arabic, Hebrew, and other widely used phonetic alphabets.
		//   * `x0900`...`xD7FF` — South and Southeast Asian scripts (such as Devanagari and Thai), the main block of CJK (Chinese, Japanese, Korean) Unified Ideographs, and Korean Hangul syllables.
		// * Excluded: `xD800`...`xDBFF` — The 1,024 UTF-16 High Surrogate code points. These are not valid standalone characters. Instead, they always act as the first 16-bit half of a surrogate pair used to encode supplementary characters from `x10000` to `x10FFFF`.
		// * Excluded: `xDC00`...`xDFFF` — The 1,024 UTF-16 Low Surrogate code points. These are not valid standalone characters. Instead, they always act as the second 16-bit half of a surrogate pair used to encode supplementary characters from `x10000` to `x10FFFF`.
		// * `xE000`...`xFFFD`
		//   * `xE000`...`xF8FF` — Private Use Area (6,400 code points reserved for custom, application-specific, or vendor-specific symbols).
		//   * `xF900`...`xFAFF` — 512 duplicate Chinese, Japanese, and Korean characters retained strictly for round-trip compatibility with older national character encodings.
		//   * `xFB00`...`xFDFF` — Pre-composed ligatures (like ﬁ and ﬂ), Armenian and Hebrew presentation forms, and contextual Arabic glyph shapes.
		//   * `xFE00`...`xFE2F` — Invisible modifiers (like U+FE0F, which forces a symbol to render as a colorful emoji) and combining diacritical halfmarks.
		//   * `xFE30`...`xFE6F` — Vertical punctuation forms for East Asian vertical text and small glyph variants.
		//   * `xFE70`...`xFEFF` — Additional Arabic contextual forms and U+FEFF (Zero Width No-Break Space / Byte Order Mark).
		//   * `xFF00`...`xFFEF` — Fullwidth ASCII characters (like Ａ, Ｂ, Ｃ) and halfwidth Katakana used to align Latin text with fixed-width East Asian characters.
		//   * `xFFF0`...`xFFFD` — System formatting controls like the Object Replacement Character (U+FFFC) and ends at U+FFFD (the Replacement Character ``, used when a decoder encounters broken or unrecognized byte sequences).
		// * Excluded: `xFFFE`...`xFFFF` — Two permanently reserved non-characters that're used strictly for internal software processing and detecting byte-order errors. They have no visual glyphs, and cannot be assigned a text meaning.
		// * `x10000`...`x10FFFF` — Characters beyond the "Basic Multilingual Plane", such as modern emojis and rare historical scripts. They're re legal as long as they are written as a single combined Unicode code point rather than a pair of xD800–xDFFF "surrogates".
		//
		// Sidenote: Javascript represents strings internally using UTF-16, meaning that characters from x10000 to x10FFFF
		//           are encoded as "surrogate pairs" (a "high surrogate" [\uD800-\uDBFF] followed by a "low surrogate" [\uDC00-\uDFFF]).
		//           Any unpaired surrogates are illegal in XML 1.0, and should be filtered out.
		//
		// const ILLEGAL_XML_10_CHARACTER_SEARCH_REG_EXP = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]/g;
		//
		// The `ILLEGAL_XML_10_CHARACTER_SEARCH_REG_EXP` above can be used to find illegal XML 1.0 characters
		// but it can't really be used to replace those, because the `[^\uD800-\uDBFF]` part in it would
		// accidentally delete a valid preceding character matching that part of the reg exp.
		//
		// Instead, a different regexp should be used for replacing illegal characters —
		// one that matches valid surrogate pairs just to skip them.
		//
		// const ILLEGAL_XML_10_CHARACTER_REPLACEMENT_REG_EXP = /([\uD800-\uDBFF][\uDC00-\uDFFF])|([\u0000-\u0008\u000B\u000C\u000E-\u001F\uD800-\uDFFF\uFFFE\uFFFF])/g
		//
		.replace(
			/([\uD800-\uDBFF][\uDC00-\uDFFF])|([\x00-\x1F\uD800-\uDFFF\uFFFE\uFFFF])/g,
			(match, validSurrogatePair, character) => {
				// If it's a `x10000`...`x10FFFF` character that is represented by a "surrogate pair"
				// of two "surrogate" characters then it represents a valid UTF-16 character and shouldn't be replaced.
				if (validSurrogatePair) {
					return validSurrogatePair
				}

				const characterCode = character.charCodeAt(0)

				// XML 1.0 explicitly allows the following whitespace characters:
				// * \t (0x09)
				// * \n (0x0A)
				// * \r (0x0D)
				//
				// If such characters are encountered in an attribute value, they should be replaced with
				// a single space 0x20 by a parser that reads the XML. So it's an XML reader's job, not XML writer's.
				// See the "3.3.3 Attribute-Value Normalization" section of the XML 1.0 specification for reference.
				// https://www.w3.org/TR/xml/
				//
				// Also, secion "2.11 End-of-Line Handling" of the XML 1.0 specification dictates that
				// an XML reader should replace both the two-character sequence `0x0D 0x0A` and any `0x0D`
				// that is not followed by `0x0A` to a single `0x0A` character. Again, it's an XML reader's job, not XML writer's.
				//
				// So an XML writer can just write these 3 characters as is.
				//
				if (characterCode === 0x09 || characterCode === 0x0A || characterCode === 0x0D) {
					return character
				}

				// Format as _xHHHH_ with uppercase 4-digit hex
				const hexCode = characterCode.toString(16).toUpperCase()
				return `_x${hexCode.padStart(4, '0')}_`
			}
		)
}

// function padStart(string, targetLength, padString) {
// 	// `padStart` is not supported in very old browsers like Internet Explorer 11.
// 	if (string.padStart) {
// 		return string.padStart(targetLength, padString)
// 	}
// 	while (string.length < targetLength) {
// 		string = padString + string
// 	}
// 	return string
// }