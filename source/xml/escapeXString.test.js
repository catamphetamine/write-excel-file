import { describe, it } from 'mocha'
import { expect } from 'chai'

import escapeXString from './escapeXString.js'

describe('escapeXString', () => {
	it('should escape substrings that look like `_xHHHH_` escape sequences', () => {
		expect(escapeXString('_x0041_')).to.equal('_x005F_x0041_')
		expect(escapeXString('a_x00e9_b')).to.equal('a_x005F_x00e9_b')
		expect(escapeXString('_x005F_')).to.equal('_x005F_x005F_')
		expect(escapeXString('_x005F_x0041_')).to.equal('_x005F_x005F_x005F_x0041_')
		expect(escapeXString('_x0041__x0042_')).to.equal('_x005F_x0041__x005F_x0042_')
		expect(escapeXString('__x0041__')).to.equal('__x005F_x0041__')
		expect(escapeXString('_xD83D__xDE00_')).to.equal('_x005F_xD83D__x005F_xDE00_')
	})

	it('should not change other text', () => {
		expect(escapeXString('plain')).to.equal('plain')
		expect(escapeXString('_x0041')).to.equal('_x0041')
		expect(escapeXString('x0041_')).to.equal('x0041_')
		expect(escapeXString('_X0041_')).to.equal('_X0041_')
		expect(escapeXString('_x004G_')).to.equal('_x004G_')
		expect(escapeXString('_x_')).to.equal('_x_')
	})

	it('should escape string in such a way that it\'s still valid after dropping any illegal XML 1.0 characters', () => {
		expect(escapeXString('_\x01x0041_')).to.equal('_x005F_x0041_')
	})
})