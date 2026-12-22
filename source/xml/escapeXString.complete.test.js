
import { describe, it } from 'mocha'
import { expect } from 'chai'

import escapeXString from './escapeXString.complete.js'

describe('escapeXString', () => {
	it('should encode non-allowed "control characters"', () => {
		expect(escapeXString('a\u0001b')).to.equal('a_x0001_b')
	})

	it('should not encode explicitly allowed whitespaces', () => {
		expect(escapeXString('a\r\nb\tc')).to.equal('a\r\nb\tc')
	})

	it('should not encode allowed non-ASCII characters', () => {
		expect(escapeXString('é')).to.equal('é')
	})

	it('should not encode valid surrogate pairs', () => {
		expect(escapeXString('\u{1F600}')).to.equal('\u{1F600}')
		expect(escapeXString('\uD83D\uDE00')).to.equal('\uD83D\uDE00')
		expect(escapeXString('\u0001\uD83D\uDE00\u0001')).to.equal('_x0001_\uD83D\uDE00_x0001_')
	})

	it('should encode invalid surrogate pairs', () => {
		expect(escapeXString('\uD83D')).to.equal('_xD83D_')
		expect(escapeXString('\uD83D\u0001')).to.equal('_xD83D__x0001_')
		expect(escapeXString('\u0001\uDE00')).to.equal('_x0001__xDE00_')
		expect(escapeXString('\uDE00')).to.equal('_xDE00_')
	})

	it('should encode an underscore', () => {
		expect(escapeXString('_x0041_')).to.equal('_x005F_x0041_')
		expect(escapeXString('_x0041_x0041_')).to.equal('_x005F_x0041_x0041_')
		// No need to encode the underscore here.
		expect(escapeXString('a_b')).to.equal('a_b')
	})
})