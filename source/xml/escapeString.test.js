
import { describe, it } from 'mocha'
import { expect } from 'chai'

import escapeString from './escapeString.js'

describe('escapeString', () => {
	it('should encode non-allowed "control characters"', () => {
		expect(escapeString('a\u0001b')).to.equal('a_x0001_b')
	})

	it('should not encode explicitly allowed whitespaces', () => {
		expect(escapeString('a\r\nb\tc')).to.equal('a\r\nb\tc')
	})

	it('should not encode allowed non-ASCII characters', () => {
		expect(escapeString('é')).to.equal('é')
	})

	it('should not encode valid surrogate pairs', () => {
		expect(escapeString('\u{1F600}')).to.equal('\u{1F600}')
		expect(escapeString('\uD83D\uDE00')).to.equal('\uD83D\uDE00')
		expect(escapeString('\u0001\uD83D\uDE00\u0001')).to.equal('_x0001_\uD83D\uDE00_x0001_')
	})

	it('should encode invalid surrogate pairs', () => {
		expect(escapeString('\uD83D')).to.equal('_xD83D_')
		expect(escapeString('\uD83D\u0001')).to.equal('_xD83D__x0001_')
		expect(escapeString('\u0001\uDE00')).to.equal('_x0001__xDE00_')
		expect(escapeString('\uDE00')).to.equal('_xDE00_')
	})

	it('should encode an underscore', () => {
		expect(escapeString('_x0041_')).to.equal('_x005F_x0041_')
		expect(escapeString('_x0041_x0041_')).to.equal('_x005F_x0041_x0041_')
		// No need to encode the underscore here.
		expect(escapeString('a_b')).to.equal('a_b')
	})
})