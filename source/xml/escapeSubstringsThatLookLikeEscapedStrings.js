// This file was originally submitted by Oba Yang:
// https://github.com/catamphetamine/write-excel-file/pull/26

// This regular expression uses a "lookahead" feature, which is supported across legacy browsers.
//
// This regular expression also correctly the cases such as "_x005F_x0041_" when a trailing "_"
// of one quasi-escaped sequence could become a leading "_" of another quasi-escaped sequence.
//
const ESCAPE_SEQUENCE_START_REGEXP = /_(?=x[0-9A-Fa-f]{4}_)/g

/**
 * Escapes the substrings that look like `_xHHHH_` escape sequences
 * of the `ST_Xstring` ("Escaped String") type in XLSX specification.
 *
 * When reading an XLSX file, Excel decodes `_xHHHH_` as the character
 * with the code `HHHH`, so a plain "_x0041_" text would be shown as "A".
 * To keep such text as is, its leading "_" is written as `_x005F_`,
 * which is how Excel itself writes it: "_x0041_" → "_x005F_x0041_".
 *
 * @param {string} string
 * @returns {string}
 */
export default function escapeXlsxString(string) {
	return string.replace(ESCAPE_SEQUENCE_START_REGEXP, '_x005F_')
}