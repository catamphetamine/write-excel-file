import { describe, it } from 'mocha'
import { expect } from 'chai'

import generateSharedStringsXml from './sharedStrings.xml.js'

describe('xlsx/files/sharedStrings.xml', () => {
	// This test was originally submitted by Oba Yang:
	// https://github.com/catamphetamine/write-excel-file/pull/26
	it('should escape text that looks like an `_xHHHH_` escape sequence', () => {
		// Otherwise Excel would show "_x0041_" as "A".
		expect(generateSharedStringsXml(['_x0041_', 'a_x00e9_b', '_x0041__x0042_', 'plain', '_x0041', '_X0041_', '_\x01x0041_'])).to.equal(
			'<?xml version="1.0"?>' +
			'<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
			'<si><t>_x005F_x0041_</t></si>' +
			'<si><t>a_x005F_x00e9_b</t></si>' +
			'<si><t>_x005F_x0041__x005F_x0042_</t></si>' +
			'<si><t>plain</t></si>' +
			'<si><t>_x0041</t></si>' +
			'<si><t>_X0041_</t></si>' +
			'<si><t>_x005F_x0041_</t></si>' +
			'</sst>'
		)
	})
})