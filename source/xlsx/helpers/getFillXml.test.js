import { describe, it } from 'mocha'
import { expect } from 'chai'

import getFillXml from './getFillXml.js'

describe('getFillXml()', () => {
	it('should create a solid fill', () => {
		expect(getFillXml({ backgroundColor: '#aabbcc' })).to.equal(
			'<fill><patternFill patternType="solid"><fgColor rgb="FFAABBCC"/><bgColor indexed="64"/></patternFill></fill>'
		)
	})

	it('should create a pattern fill', () => {
		expect(getFillXml({ fillPatternStyle: 'lightGrid', fillPatternColor: '#112233', backgroundColor: '#aabbcc' })).to.equal(
			'<fill><patternFill patternType="lightGrid"><fgColor rgb="FF112233"/><bgColor rgb="FFAABBCC"/></patternFill></fill>'
		)
	})

	it('should create a pattern fill without a background color', () => {
		expect(getFillXml({ fillPatternStyle: 'lightGrid', fillPatternColor: '#112233' })).to.equal(
			'<fill><patternFill patternType="lightGrid"><fgColor rgb="FF112233"/></patternFill></fill>'
		)
	})

	it('should create a pattern fill without a pattern color', () => {
		expect(getFillXml({ fillPatternStyle: 'lightGrid', backgroundColor: '#aabbcc' })).to.equal(
			'<fill><patternFill patternType="lightGrid"><bgColor rgb="FFAABBCC"/></patternFill></fill>'
		)
	})

	it('should create a solid fill from a pattern color', () => {
		expect(getFillXml({ fillPatternStyle: 'solid', fillPatternColor: '#112233' })).to.equal(
			'<fill><patternFill patternType="solid"><fgColor rgb="FF112233"/><bgColor indexed="64"/></patternFill></fill>'
		)
	})
})
