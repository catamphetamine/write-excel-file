import { describe, it } from 'mocha'
import { expect } from 'chai'

import escapeXlsxString from './escapeXlsxString.js'

describe('xlsx/escapeXlsxString', () => {
	it('should escape substrings that look like `_xHHHH_` escape sequences', () => {
		expect(escapeXlsxString('_x0041_')).to.equal('_x005F_x0041_')
		expect(escapeXlsxString('a_x00e9_b')).to.equal('a_x005F_x00e9_b')
		expect(escapeXlsxString('_x005F_')).to.equal('_x005F_x005F_')
		expect(escapeXlsxString('_x005F_x0041_')).to.equal('_x005F_x005F_x005F_x0041_')
		expect(escapeXlsxString('_x0041__x0042_')).to.equal('_x005F_x0041__x005F_x0042_')
		expect(escapeXlsxString('__x0041__')).to.equal('__x005F_x0041__')
		expect(escapeXlsxString('_xD83D__xDE00_')).to.equal('_x005F_xD83D__x005F_xDE00_')
	})

	it('should not change other text', () => {
		expect(escapeXlsxString('plain')).to.equal('plain')
		expect(escapeXlsxString('_x0041')).to.equal('_x0041')
		expect(escapeXlsxString('x0041_')).to.equal('x0041_')
		expect(escapeXlsxString('_X0041_')).to.equal('_X0041_')
		expect(escapeXlsxString('_x004G_')).to.equal('_x004G_')
		expect(escapeXlsxString('_x_')).to.equal('_x_')
	})
})
