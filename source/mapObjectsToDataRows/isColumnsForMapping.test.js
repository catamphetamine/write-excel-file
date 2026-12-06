import { describe, it } from 'mocha'
import { expect } from 'chai'

import isColumnsForMapping from './isColumnsForMapping.js'

describe('isColumnsForMapping()', () => {
	it('should detect columns for object mapping', () => {
		expect(isColumnsForMapping([{}, { value: () => 1 }])).to.equal(true)
		expect(isColumnsForMapping([{}, { cell: () => ({ value: 1 }) }])).to.equal(true)
		expect(isColumnsForMapping([{}, {}])).to.equal(false)
	})
})