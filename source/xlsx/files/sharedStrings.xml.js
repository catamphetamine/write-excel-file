import sanitizeTextContent from '../../xml/sanitizeTextContent.js'
import escapeXlsxString from '../escapeXlsxString.js'

export default function generateSharedStringsXml(sharedStrings) {
	let xml = '<?xml version="1.0"?>'
	xml += '<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
	for (const string of sharedStrings) {
		const attributes = string.trim().length === string.length ? '' : ' xml:space="preserve"';
		xml += `<si><t${attributes}>`
		// `_xHHHH_` lookalikes are escaped after the invalid characters have been removed,
		// because removing a character could produce one: "_\x01x0041_" → "_x0041_".
		xml += escapeXlsxString(sanitizeTextContent(string))
		xml += '</t></si>'
	}
	xml += '</sst>'
	return xml
}