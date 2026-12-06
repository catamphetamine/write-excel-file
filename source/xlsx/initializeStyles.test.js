import { describe, it } from 'mocha'
import { expect } from 'chai'

import initializeStyles from './initializeStyles.js'

describe('initializeStyles()', () => {
	it('should correctly detect "General" as a built-in format ID rather than a custom format', () => {
		const { findOrCreateCellStyle, getCellStyles } = initializeStyles()
		findOrCreateCellStyle({ format: 'General' })
		findOrCreateCellStyle({ format: 'General2' })
		expect(getCellStyles().formats).to.deep.equal(['General2'])
	})
})
