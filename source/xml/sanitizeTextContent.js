import escapeXmlSpecialCharacters from './escapeXmlSpecialCharacters.js'
import removeInvalidXmlCharacters from './removeInvalidXmlCharacters.js'

// In the ECMA-376 SpreadsheetML schema (`sml.xsd`), `ST_Xstring` is predominantly used for
// XML attributes (such as sheet name, definedName name, font name, etc.), rather than
// element text content.
//
// However, there is a specific, finite set of XML elements across `.xlsx` package files
// whose inner text content is explicitly typed as `ST_Xstring` (requiring `_xHHHH_` escaping
// for invalid XML 1.0 characters, \r, and leading underscores in `_xHHHH_` patterns):
//
// So while very common, `ST_Xstring` is not used for each and every element's text content,
// so it shouldn't just escape any text content here as if it was an `ST_Xstring`.
// That's the reason why it doesn't escape using `_xHHHH_` sequences here automatically,
// and instead provides a separate exported function called `escapeXString()` to apply
// the `_xHHHH_` escaping selectively for the elements whose text content requires it,
// in order to not accidentally alter the text that should've been left unchanged.
// https://github.com/catamphetamine/write-excel-file/pull/30
//
// The elements that use `ST_Xstring` for their text content:
//
// 1. Shared Strings (xl/sharedStrings.xml)
//
// • <t> (Text) — Child of <si> (String Item) or <r> (Rich Text Run).
//   Holds the actual text strings in the shared string table.
//
// 2. Worksheets (xl/worksheets/sheet*.xml)
//
// • <t> (Text) — Child of <is> (Inline String) or <r> (Rich Text Run) inside a cell <c t="inlineStr">, holding inline cell text.
// • <v> (Cell Value) — Child of <c> (Cell). While <v> is schema-typed as ST_Xstring to accommodate all cell types, its content is only treated as an escaped string when the cell holds a cached formula string (t="str") (for numbers, booleans, and shared string indices, it holds raw numeric/boolean tokens).
// • <f> (Formula) — Child of <c> (Cell). Uses ST_Formula, which is a direct restriction of ST_Xstring.
// • <oddHeader>, <oddFooter>, <evenHeader>, <evenFooter>, <firstHeader>, <firstFooter> — Children of <headerFooter>, holding page header and footer text (including formatting codes).
// • <formula1>, <formula2> — Children of <dataValidation>, holding validation formulas or list strings (typed as ST_Formula -> ST_Xstring).
// • <formula> — Child of <cfRule> (Conditional Formatting Rule), holding conditional formatting formulas (ST_Formula -> ST_Xstring).
//
// 3. Workbook (xl/workbook.xml)
//
// • <definedName> — Child of <definedNames>, holding the formula or reference expression for a named range (ST_Formula -> ST_Xstring).
//
// 4. Comments (xl/comments*.xml)
//
// • <t> (Text) — Child of <text> or <r> inside <comment>, holding comment text.
// • <author> — Child of <authors>, holding the name of a comment author.
//
// 5. External Links & Supplementary Data (xl/externalLinks/externalLink*.xml)
//
// • <v> (Value) — Child of <cell> inside <sheetData>, holding cached external cell values.
// • <val> (DDE Link Value) — Child of <values> inside <ddeItem>, holding cached DDE values.
//
// 6. Volatile Dependencies (xl/volatileDependencies.xml)
//
// • <v> (Value) — Child of <tr > (Topic Result), holding cached RTD/Cube function values.
// • <stp> (Strings in Subtopic) — Child of <tp> (Topic), holding additional string arguments for real-time data topics.
//
// 7. Shared Workbook Revisions (xl/revisions/revisionHeaders.xml & revisionLog*.xml)
//
// • <oldFormula> — Child of <rcft> (Revision Cell Formula), holding previous formula text (ST_Formula -> ST_Xstring).
// • <v> / <t> — Inside <oc> (Old Cell) and <nc> (New Cell) within <rcc> (Revision Cell Change), mirroring worksheet cell values and inline strings.

/**
 * Removes invalid characters and escapes "speciaL" characters in an XML element's text content.
 * @param {string} textContent
 * @returns {string}
 */
export default function sanitizeTextContent(textContent) {
	if (typeof textContent !== 'string') {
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
	textContent = removeInvalidXmlCharacters(textContent)

	// Escape "special" characters.
	return escapeXmlSpecialCharacters(textContent, { isAttributeValue: false })
}