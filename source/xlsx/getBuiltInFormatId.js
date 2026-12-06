// XLSX specification has a range of built-in formats, with IDs ranging from 0 to 163.
// Each such built-in format has a specific format code, to which an ID is assigned.
//
// Some of those built-in formats are "universal" in a sense that they're supported in all locales.
// Other formats are locale-specific, and are only available in certain locales, while in other locales
// their behavior is undefined and therefore completely unpredictable.
//
// This function looks at a format code and attempts to find a "universal" built-in format for it.
// Why? Because this way a spreadsheet viewing application displays the cell type more correctly,
// i.e. it would better convey to the user what is the common name for the format that is used for a cell.
// For example, "Currency" or "Accounting" rather than just non-descriptive "Custom".
//
export default function getBuiltInFormatId(formatCode) {
	// Here, it only matches the format code against the "universal" locale-unspecific formats.
	//
	// Could it go further and also look in locale-specific formats? It could, but then it would
	// introduce more confusion to the user rather than eliminate it. Jere's an example.
	//
	// Consider a Thai-specific format with ID `81`.
	// It has a format code "d/m/bb", and displays a date using the Thai Buddhist calendar.
	// So it works well for users from Thailand.
	//
	// But for users coming from any other locale, such as US (en-US) locale,
	// a built-in format with ID `81` simply doesn't exist, so viewing such an `.xlsx` file
	// will either fall back to "General" cell type, or it might even go weirder
	// and display the date value in a completely unrelated and confusing way.
	// For example, it would just display "07:20.3" for a date value of Dec 6th, 2026, 23:07.
	// Totally unexpected and utterly confusing.
	//
	// That's why this package doesn't simply replace "d/m/bb" format code with a built-in
	// format ID `81`. Instead it just leaves the format code as is and considers it a custom format.
	//
	// For example, if the format code is left as is, and a custom format is created from it,
	// then for a user from United States it would display "6-12-26" for a date value of Dec 6th, 2026.
	// That's totally expected and reasonable.
	//
	return FORMAT_CODE_DICTIONARY[formatCode]
}

// The index of a format code in this array is equal to its `numFmtId`, according to the spec.
//
// Only the formats up to ID 49 are currently included.
//
// Not included formats or format code variations:
// * 5–8, 41–44: Omitted from ECMA-376 because currency symbols and accounting spacing depend on locale (in en-US Excel, they correspond to currency/accounting patterns like $#,##0_);($#,##0) and _(* #,##0_);...).
// * 23–26, 63–66, 82–163: Reserved/unassigned in the specification; if used, an explicit <numFmt> entry must be present in styles.xml.
// * East Asian Locales (zh-tw, zh-cn, ja-jp, ko-kr) — IDs 27–36 and 50–58 map to different format strings depending on the East Asian UI locale.
//
const BUILT_IN_FORMAT_CODES = [
  'General', // 0: Default format
  '0', // 1: Integer
  '0.00', // 2: Two decimal places
  '#,##0', // 3: Thousands separator
  '#,##0.00', // 4: Thousands separator + two decimals
  , // Not specified
  , // Not specified
  , // Not specified
  , // Not specified
  '0%', // 9: Percentage (integer)
  '0.00%', // 10: Percentage (two decimals)
  '0.00E+00', // 11: Scientific notation
  '# ?/?', // 12: Fraction
  '# ??/??', // 13: Fraction
  'mm-dd-yy', // 14: Short Date
  'd-mmm-yy', // 15: Date
  'd-mmm', // 16: Date
  'mmm-yy', // 17: Date
  'h:mm AM/PM', // 18: Time
  'h:mm:ss AM/PM', // 19: Time
  'h:mm', // 20: Time
  'h:mm:ss', // 21: Time
  'm/d/yy h:mm', // 22: Date + Time
  , // Not specified
  , // Not specified
  , // Not specified
  , // Not specified
  , // Not specified
  , // Not specified
  , // Not specified
  , // Not specified
  , // Not specified
  , // Not specified
  , // Not specified
  , // Not specified
  , // Not specified
  , // Not specified
  '#,##0 ;(#,##0)', // 37: Number with parentheses for negatives
  '#,##0 ;[Red](#,##0)', // 38: Red negatives
  '#,##0.00;(#,##0.00)', // 39: Two decimals with parentheses for negatives
  '#,##0.00;[Red](#,##0.00)', // 40: Two decimals with red negatives
  , // Not specified
  , // Not specified
  , // Not specified
  , // Not specified
  'mm:ss', // 45: Elapsed / time
  '[h]:mm:ss', // 46: Elapsed hours
  'mmss.0', // 47: Sub-second time
  '##0.0E+0', // 48: Scientific notation
  '@' // 49: Text format
]

// Excel drifts off the spec in a few instances for historical reasons.
// This isn't considered violation of the spec because the spec doesn't
// specify the format codes as ones that should be strictly adhered to.
// Instead, those format codes are for illustration purpose, and deviations are allowed.
const BUILT_IN_FORMAT_CODES_ALTERNATIVES_IN_EXCEL = [
  ,
  ,
  ,
  ,
  ,
  ,
  ,
  ,
  ,
  ,
  ,
  ,
  ,
  ,
  'm/d/yyyy', // ID 14: Short Date. Difference: Uses slashes instead of hyphens, single-digit month/day, and 4-digit year (also varies heavily by OS locale).
  ,
  ,
  ,
  ,
  ,
  ,
  ,
  'm/d/yyyy h:mm', // ID 22: Date and Time. Difference: Uses a 4-digit year (yyyy) instead of a 2-digit year (yy).
  ,
  ,
  ,
  ,
  ,
  ,
  ,
  ,
  ,
  ,
  ,
  ,
  ,
  ,
  '#,##0_);(#,##0)', // ID 37: formats numbers as whole integers with thousands separators, wrapping negative numbers in parentheses while reserving matching trailing space on positive numbers for vertical alignment. Difference: Uses _)  (space width of a closing parenthesis) instead of a literal space ( ) for positive alignment.
  '#,##0_);[Red](#,##0)', // ID 38: integer format with thousands separators that displays negative numbers in red parentheses. Difference: Uses _) instead of a literal space ( ) for positive alignment.
  '#,##0.00_);(#,##0.00)', // ID 39: formats numbers with a thousands separator and two decimal places, wrapping negative numbers in parentheses instead of using a minus sign. Difference: Adds _) padding to the positive section (the spec omits alignment padding entirely).
  '#,##0.00_);[Red](#,##0.00)', // ID 40: displays numbers with thousands separators, two decimal places, and red parentheses for negative values. Difference: Adds _) padding to the positive section (the spec omits alignment padding entirely).
  ,
  ,
  ,
  ,
  ,
  ,
  'mm:ss.0' // , // ID 47: displays a numeric time value as two-digit minutes, two-digit seconds, and tenths of a second without a colon separator. Difference: Includes a colon (:) separator between minutes and seconds.
  // ,
  // ,
  // ,
  // ,
  // ,
  // ,
  // ,
  // 'yyyy/mm/dd' // ID 55: Korean locale-specific built-in format. Difference: uses slashes (/) instead of hyphens (-).
]

// // Duplicate format codes are a known fact, are not a bug,
// // and are a legacy compatibility thing in the XLSX specification.
// const ZH_TW_FORMAT_CODES = new Array(27).concat([
// 	'[$-404]e/m/d', // 27
// 	'[$-404]e"年"m"月"d"日"', // 28
// 	'[$-404]e"年"m"月"d"日"', // 29
// 	'm/d/yy', // 30
// 	'yyyy"年"m"月"d"日"', // 31
// 	'hh"時"mm"分"', // 32
// 	'hh"時"mm"分"ss"秒"', // 33
// 	'上午/下午hh"時"mm"分"', // 34
// 	'上午/下午hh"時"mm"分"ss"秒"', // 35
// 	'[$-404]e/m/d' // 36
// ]).concat(new Array(13)).concat([
// 	'[$-404]e/m/d', // 50
// 	'[$-404]e"年"m"月"d"日"', // 51
// 	'上午/下午hh"時"mm"分"', // 52
// 	'上午/下午hh"時"mm"分"ss"秒"', // 53
// 	'[$-404]e"年"m"月"d"日"', // 54
// 	'上午/下午hh"時"mm"分"', // 55
// 	'上午/下午hh"時"mm"分"ss"秒"', // 56
// 	'[$-404]e/m/d', // 57
// 	'[$-404]e"年"m"月"d"日"', // 58
// ])

// // Duplicate format codes are a known fact, are not a bug,
// // and are a legacy compatibility thing in the XLSX specification.
// const ZH_CN_FORMAT_CODES = new Array(27).concat([
// 	'yyyy"年"m"月"', // 27
// 	'm"月"d"日"', // 28
// 	'm"月"d"日"', // 29
// 	'm-d-yy', // 30
// 	'yyyy"年"m"月"d"日"', // 31
// 	'h"时"mm"分"', // 32
// 	'h"时"mm"分"ss"秒"', // 33
// 	'上午/下午h"时"mm"分"', // 34
// 	'上午/下午h"时"mm"分"ss"秒"', // 35
// 	'yyyy"年"m"月"' // 36
// ]).concat(new Array(13)).concat([
// 	'yyyy"年"m"月"', // 50
// 	'm"月"d"日"', // 51
// 	'yyyy"年"m"月"', // 52
// 	'm"月"d"日"', // 53
// 	'm"月"d"日"', // 54
// 	'上午/下午h"时"mm"分"', // 55
// 	'上午/下午h"时"mm"分"ss"秒"', // 56
// 	'yyyy"年"m"月"', // 57
// 	'm"月"d"日"' // 58
// ])

// // Duplicate format codes are a known fact, are not a bug,
// // and are a legacy compatibility thing in the XLSX specification.
// const JA_JP_FORMAT_CODES = new Array(27).concat([
// 	'[$-411]ge.m.d', // 27
// 	'[$-411]ggge"年"m"月"d"日"', // 28
// 	'[$-411]ggge"年"m"月"d"日"', // 29
// 	'm/d/yy', // 30
// 	'yyyy"年"m"月"d"日"', // 31
// 	'h"時"mm"分"', // 32
// 	'h"時"mm"分"ss"秒"', // 33
// 	'yyyy"年"m"月"', // 34
// 	'm"月"d"日"', // 35
// 	'[$-411]ge.m.d' // 36
// ]).concat(new Array(13)).concat([
// 	'[$-411]ge.m.d', // 50
// 	'[$-411]ggge"年"m"月"d"日"', // 51
// 	'yyyy"年"m"月"', // 52
// 	'm"月"d"日"', // 53
// 	'[$-411]ggge"年"m"月"d"日"', // 54
// 	'yyyy"年"m"月"', // 55
// 	'm"月"d"日"', // 56
// 	'[$-411]ge.m.d', // 57
// 	'[$-411]ggge"年"m"月"d"日"' // 58
// ])

// // Duplicate format codes are a known fact, are not a bug,
// // and are a legacy compatibility thing in the XLSX specification.
// const KO_KR_FORMAT_CODES = new Array(27).concat([
// 	'yyyy"年" mm"月" dd"日"', // 27
// 	'mm-dd', // 28
// 	'mm-dd', // 29
// 	'mm-dd-yy', // 30
// 	'yyyy"년" mm"월" dd"일"', // 31
// 	'h"시" mm"분"', // 32
// 	'h"시" mm"분" ss"초"', // 33
// 	'yyyy-mm-dd', // 34
// 	'yyyy-mm-dd', // 35
// 	'yyyy"年" mm"月" dd"日"' // 36
// ]).concat(new Array(13)).concat([
// 	'yyyy"年" mm"月" dd"日"', // 50
// 	'mm-dd', // 51
// 	'yyyy-mm-dd', // 52
// 	'yyyy-mm-dd', // 53
// 	'mm-dd', // 54
// 	'yyyy-mm-dd', // 55
// 	'yyyy-mm-dd', // 56
// 	'yyyy"年" mm"月" dd"日"', // 57
// 	'mm-dd' // 58
// ])

// // According to the ECMA-376 (Office Open XML) specification for `<numFmt>`,
// // IDs `59` through `81` are exclusively reserved for the Thai (THA) locale.
// //
// const TH_TH_FORMAT_CODES = new Array(59).concat([
// 	't0', // 59
// 	't0.00', // 60
// 	't#,##0', // 61
// 	't#,##0.00', // 62
// 	,
// 	,
// 	,
// 	,
// 	't0%', // 67
// 	't0.00%', // 68
// 	't# ?/?', // 69
// 	't# ??/??', // 70
// 	'ว/ด/ปปปป', // 71
// 	'ว-ดดด-ปป', // 72
// 	'ว-ดดด', // 73
// 	'ดดด-ปป', // 74
// 	'ช:นน', // 75
// 	'ช:นน:ทท', // 76
// 	'ว/ด/ปปปป ช:นน', // 77
// 	'นน:ทท', // 78
// 	'[ช]:นน:ทท', // 79
// 	'นน:ทท.0', // 80
// 	'd/m/bb', // 81
// ])

const FORMAT_CODE_COLLECTIONS = [
	BUILT_IN_FORMAT_CODES,
	BUILT_IN_FORMAT_CODES_ALTERNATIVES_IN_EXCEL
	// ZH_TW_FORMAT_CODES,
	// ZH_CN_FORMAT_CODES,
	// JA_JP_FORMAT_CODES,
	// KO_KR_FORMAT_CODES,
	// TH_TH_FORMAT_CODES
]

const FORMAT_CODE_DICTIONARY = {}

for (const formatCodesCollection of FORMAT_CODE_COLLECTIONS) {
	let formatId = 0
	for (const formatCode of formatCodesCollection) {
		if (formatCode) {
			// // There are duplicates. For example, see "ko-kr" format codes.
			// if (!FORMAT_CODE_DICTIONARY[formatCode]) {
				FORMAT_CODE_DICTIONARY[formatCode] = formatId
			// }
		}
		formatId++
	}
}