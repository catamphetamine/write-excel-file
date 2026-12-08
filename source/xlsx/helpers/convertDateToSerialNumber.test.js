import { describe, it } from 'mocha'
import { expect } from 'chai'

import convertDateToSerialNumber from './convertDateToSerialNumber.js'

describe('convertDateToSerialNumber()', () => {
	it('should convert a Date to an XLSX serial number', () => {
		// https://mcronberg.github.io/serialdate/
		expect(convertDateToSerialNumber(new Date('2000-01-01'))).to.equal(36526)
	})

	it('should account for Excel treating 1900 as a leap year', () => {
		expect(convertDateToSerialNumber(new Date('1900-01-01'))).to.equal(1)
		expect(convertDateToSerialNumber(new Date('1900-01-31'))).to.equal(31)
		expect(convertDateToSerialNumber(new Date('1900-02-28'))).to.equal(59)
		expect(convertDateToSerialNumber(new Date('1900-02-28T12:00:00.000Z'))).to.equal(59.5)
		expect(convertDateToSerialNumber(new Date('1900-03-01'))).to.equal(61)
		expect(convertDateToSerialNumber(new Date('1900-03-01T06:00:00.000Z'))).to.equal(61.25)
	})
})