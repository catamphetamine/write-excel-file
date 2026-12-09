/**
 * Tells whether a conditional formatting rule is a "data bar" one.
 *
 * A "data bar" rule differs from the other ones in that it doesn't have a `style`:
 * it draws a bar inside the cell rather than restyling the cell, so it doesn't
 * reference any `<dxf/>` element in "styles.xml" file.
 *
 * Because of that, such rules have to be skipped both when assigning `<dxf/>` indexes
 * and when generating the `<dxf/>` elements themselves, and those two places have to agree,
 * hence this shared function.
 *
 * @param {object} conditionalFormattingRule
 * @returns {boolean}
 */
export default function isDataBarConditionalFormattingRule(conditionalFormattingRule) {
	return Boolean(conditionalFormattingRule.dataBar)
}
