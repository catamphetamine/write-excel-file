import { describe, it } from 'mocha'
import { expect } from 'chai'

import removeInvalidXmlCharacters from './removeInvalidXmlCharacters.js'

describe('xml/removeInvalidXmlCharacters', () => {
	it('should remove control characters', () => {
		expect(removeInvalidXmlCharacters('a\x01b\x1Fc\td\ne\rf')).to.equal('abc\td\ne\rf')
	})

	it('should keep surrogate pairs', () => {
		expect(removeInvalidXmlCharacters('a😀b')).to.equal('a😀b')
		expect(removeInvalidXmlCharacters('😀😀')).to.equal('😀😀')
	})

	it('should remove an unpaired high surrogate', () => {
		expect(removeInvalidXmlCharacters('a\uD800b')).to.equal('ab')
		expect(removeInvalidXmlCharacters('a\uD800')).to.equal('a')
		expect(removeInvalidXmlCharacters('a\uD800\uD800😀')).to.equal('a😀')
	})

	it('should remove an unpaired low surrogate without removing the character before it', () => {
		expect(removeInvalidXmlCharacters('a\uDC00b')).to.equal('ab')
		expect(removeInvalidXmlCharacters('\uDC00b')).to.equal('b')
		expect(removeInvalidXmlCharacters('ab\uDC00\uDC00c')).to.equal('abc')
		expect(removeInvalidXmlCharacters('😀\uDE00a')).to.equal('😀a')
		// A string that was cut in the middle of an emoji.
		expect(removeInvalidXmlCharacters('x' + '😀'.slice(1))).to.equal('x')
	})

	it('should remove non-characters without removing the character after them', () => {
		expect(removeInvalidXmlCharacters('a﷐b')).to.equal('ab')
		expect(removeInvalidXmlCharacters('a🿾b')).to.equal('ab')
		expect(removeInvalidXmlCharacters('a􏿿b')).to.equal('ab')
		expect(removeInvalidXmlCharacters('a􏿿')).to.equal('a')
	})
})
