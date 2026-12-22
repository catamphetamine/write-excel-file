import { describe, it } from 'mocha'
import { expect } from 'chai'

import generateSharedStringsXml from './sharedStrings.xml.js'

describe('xlsx/files/sharedStrings.xml', () => {
	// This test was originally submitted by Oba Yang:
	// https://github.com/catamphetamine/write-excel-file/pull/26
	it('should escape text that looks like an `_xHHHH_` escape sequence', () => {
		// Otherwise Excel would show "_x0041_" as "A".
		expect(generateSharedStringsXml(['_x0041_', 'a_x00e9_b', '_x0041__x0042_', 'plain', '_x0041', '_X0041_'])).to.equal(
			'<?xml version="1.0"?>' +
			'<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
			'<si><t>_x005F_x0041_</t></si>' +
			'<si><t>a_x005F_x00e9_b</t></si>' +
			'<si><t>_x005F_x0041__x005F_x0042_</t></si>' +
			'<si><t>plain</t></si>' +
			'<si><t>_x0041</t></si>' +
			'<si><t>_X0041_</t></si>' +
			'</sst>'
		)
	})

	it('should escape text that looks like an `_xHHHH_` escape sequence after dropping any invisible "illegal" XML 1.0 characters', () => {
		// It should first drop any invisible "illegal" XML 1.0 characters,
		// then perform any escape-sequence-looking substrings.
		// Otherwise, if it skipped such substrings, the invisible "illegal" XML 1.0 characters
		// would be removed at a later stage, resulting in a string with an unescaped escape-sequence-looking substring.
		expect(generateSharedStringsXml(['_\x01x0041_'])).to.equal(
			'<?xml version="1.0"?>' +
			'<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
			'<si><t>_x005F_x0041_</t></si>' +
			'</sst>'
		)
	})
})