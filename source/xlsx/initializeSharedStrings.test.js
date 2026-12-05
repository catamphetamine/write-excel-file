import { describe, it } from 'mocha'
import { expect } from 'chai'

import initializeSharedStrings from './initializeSharedStrings.js'

describe('initializeSharedStrings()', () => {
	it('should return the same ID for the same string', () => {
		const { findOrCreateSharedString, getSharedStrings } = initializeSharedStrings()
		expect(findOrCreateSharedString('a')).to.equal(0)
		expect(findOrCreateSharedString('b')).to.equal(1)
		expect(findOrCreateSharedString('a')).to.equal(0)
		expect(getSharedStrings()).to.deep.equal(['a', 'b'])
	})

	// https://gitlab.com/catamphetamine/write-excel-file/-/issues/118
	it('should create shared strings for `Object.prototype` property names', () => {
		const { findOrCreateSharedString, getSharedStrings } = initializeSharedStrings()
		const strings = ['constructor', 'toString', 'hasOwnProperty', 'valueOf', '__proto__']
		for (let i = 0; i < strings.length; i++) {
			expect(findOrCreateSharedString(strings[i])).to.equal(i)
		}
		for (let i = 0; i < strings.length; i++) {
			expect(findOrCreateSharedString(strings[i])).to.equal(i)
		}
		expect(getSharedStrings()).to.deep.equal(strings)
	})
})
