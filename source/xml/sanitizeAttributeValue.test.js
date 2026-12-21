import { describe, it } from 'mocha'
import { expect } from 'chai'

import sanitizeAttributeValue from './sanitizeAttributeValue.js'
import getSelfClosingTagMarkup from './getSelfClosingTagMarkup.js'

describe('sanitizeAttributeValue', () => {
	it('should escape substrings that look like `_xHHHH_` escape sequences by default', () => {
		expect(sanitizeAttributeValue('a_x0041_&b')).to.equal('a_x005F_x0041_&amp;b')
	})

	it('should not escape substrings that look like `_xHHHH_` escape sequences when `xstring` is `false`', () => {
		expect(sanitizeAttributeValue('a_x0041_&b\u0001', { xstring: false })).to.equal('a_x0041_&amp;b')
	})
})

describe('getSelfClosingTagMarkup', () => {
	it('should not escape `_xHHHH_` substrings in the `Target` of a `<Relationship/>`', () => {
		expect(getSelfClosingTagMarkup('Relationship', {
			Id: 'rId1',
			Target: 'https://example.com/a_x0041_b?c=1&d=2',
			TargetMode: 'External'
		})).to.equal('<Relationship Id="rId1" Target="https://example.com/a_x0041_b?c=1&amp;d=2" TargetMode="External"/>')
	})

	it('should escape `_xHHHH_` substrings in other attributes', () => {
		expect(getSelfClosingTagMarkup('sheet', { name: '_x0041_' })).to.equal('<sheet name="_x005F_x0041_"/>')
		expect(getSelfClosingTagMarkup('hyperlink', { Target: '_x0041_' })).to.equal('<hyperlink Target="_x005F_x0041_"/>')
	})
})
