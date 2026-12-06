import { describe, it } from 'mocha'
import { expect } from 'chai'

import getBuiltInFormatId from './getBuiltInFormatId.js'

describe('getBuiltInFormatId()', () => {
	it('should detect built-in formats', () => {
		// Built-in format 0.
		expect(getBuiltInFormatId('General')).to.equal(0)
		// Built-in format 40.
		expect(getBuiltInFormatId('#,##0.00;[Red](#,##0.00)')).to.equal(40)
		// Excel custom built-in format 40.
		expect(getBuiltInFormatId('#,##0.00_);[Red](#,##0.00)')).to.equal(40)
		// Thai built-in format 80.
		expect(getBuiltInFormatId('นน:ทท.0')).to.equal(80)
		// Korean built-in format 27.
		expect(getBuiltInFormatId('yyyy"年" mm"月" dd"日"')).to.equal(27)
		// Not a built-in format.
		expect(getBuiltInFormatId('XYZ')).to.be.undefined
	})
})