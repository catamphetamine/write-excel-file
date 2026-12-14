import { describe, it } from 'mocha'
import { expect } from 'chai'

import generateXlsxFileContents from '../generateXlsxFileContents.js'

const DATA = [
	['Status'],
	['say "hi"'],
	['OK']
]

const getRuleXml = (condition) => {
	const files = generateXlsxFileContents(DATA, {
		conditionalFormatting: [{
			cellRange: {
				from: { row: 2, column: 1 },
				to: { row: 3, column: 1 }
			},
			condition,
			style: { backgroundColor: '#ffcccc' }
		}]
	})
	return files['xl/worksheets/sheet1.xml']
}

describe('conditionalFormatting', () => {
	it('should write a string value as a formula string literal', () => {
		expect(getRuleXml({ operator: '=', value: 'OK' })).to.include(
			'<cfRule type="cellIs" operator="equal" dxfId="0" priority="1">' +
			'<formula>"OK"</formula>' +
			'</cfRule>'
		)
	})

	it('should escape double quotes inside a string value', () => {
		expect(getRuleXml({ operator: '=', value: 'say "hi"' })).to.include(
			'<formula>"say ""hi"""</formula>'
		)
	})

	it('should escape double quotes inside both values of a "between" rule', () => {
		expect(getRuleXml({ operator: '...', value: 'a"', value2: '"z' })).to.include(
			'<formula>"a"""</formula>' +
			'<formula>"""z"</formula>'
		)
	})

	it('should write a numeric value as is', () => {
		expect(getRuleXml({ operator: '>', value: 100 })).to.include(
			'<formula>100</formula>'
		)
	})
})
