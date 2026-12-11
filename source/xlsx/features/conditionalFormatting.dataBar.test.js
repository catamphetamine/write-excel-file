// This file was originally submitted by Marco "Gatto" Boffo:
// https://github.com/catamphetamine/write-excel-file/pull/20

import { describe, it } from 'mocha'
import { expect } from 'chai'

import generateXlsxFileContents from '../generateXlsxFileContents.js'

const DATA = [
	['Product', 'Stock'],
	['Widget A', 5],
	['Widget B', 120]
]

const CELL_RANGE = {
	from: { row: 2, column: 2 },
	to: { row: 3, column: 2 }
}

const DATA_BAR_RULE = {
	cellRange: CELL_RANGE,
	dataBar: { color: '#bfbfbf' }
}

const STYLED_RULE = {
	cellRange: CELL_RANGE,
	condition: { operator: '<=', value: 10 },
	style: { backgroundColor: '#ffcccc' }
}

const countOccurrences = (string, substring) => string.split(substring).length - 1

describe('conditionalFormatting: data bar', () => {
	it('should write a "dataBar" rule', () => {
		const files = generateXlsxFileContents(DATA, { conditionalFormatting: [DATA_BAR_RULE] })
		expect(files['xl/worksheets/sheet1.xml']).to.include(
			'<conditionalFormatting sqref="B2:B3">' +
			'<cfRule type="dataBar" priority="1">' +
			'<dataBar>' +
			'<cfvo type="min"/>' +
			'<cfvo type="max"/>' +
			'<color rgb="FFBFBFBF"/>' +
			'</dataBar>' +
			'</cfRule>' +
			'</conditionalFormatting>'
		)
	})

	it('should not give a "dataBar" rule a "dxfId" attribute', () => {
		const files = generateXlsxFileContents(DATA, { conditionalFormatting: [DATA_BAR_RULE] })
		expect(files['xl/worksheets/sheet1.xml']).to.not.include('dxfId')
	})

	it('should write "showValue" only when it is disabled', () => {
		const shown = generateXlsxFileContents(DATA, {
			conditionalFormatting: [{ cellRange: CELL_RANGE, dataBar: { color: '#bfbfbf', showValue: true } }]
		})
		expect(shown['xl/worksheets/sheet1.xml']).to.include('<dataBar>')

		const hidden = generateXlsxFileContents(DATA, {
			conditionalFormatting: [{ cellRange: CELL_RANGE, dataBar: { color: '#bfbfbf', showValue: false } }]
		})
		expect(hidden['xl/worksheets/sheet1.xml']).to.include('<dataBar showValue="0">')
	})

	it('should not write a <dxfs/> element when every rule is a "dataBar" one', () => {
		const files = generateXlsxFileContents(DATA, { conditionalFormatting: [DATA_BAR_RULE] })
		expect(files['xl/styles.xml']).to.not.include('<dxfs')
	})

	// A `dxfId` is an index into the list of `<dxf/>` elements in "styles.xml".
	// A "data bar" rule doesn't add a `<dxf/>` element, so if it consumed an index anyway,
	// every styled rule after it would point at the wrong `<dxf/>`, or at a non-existent one.
	it('should not consume a "dxfId" index, across sheets', () => {
		const files = generateXlsxFileContents([
			{
				data: DATA,
				sheet: 'First',
				conditionalFormatting: [DATA_BAR_RULE, STYLED_RULE, DATA_BAR_RULE]
			},
			{
				data: DATA,
				sheet: 'Second',
				conditionalFormatting: [DATA_BAR_RULE, STYLED_RULE]
			}
		])

		// The two styled rules get a dense `0, 1` sequence despite the three data bars around them.
		expect(files['xl/worksheets/sheet1.xml']).to.include('dxfId="0"')
		expect(files['xl/worksheets/sheet2.xml']).to.include('dxfId="1"')

		// And "styles.xml" holds exactly those two `<dxf/>` elements.
		const stylesXml = files['xl/styles.xml']
		expect(stylesXml).to.include('<dxfs count="2">')
		expect(countOccurrences(stylesXml, '<dxf>')).to.equal(2)
	})

	it('should keep numbering rule priorities across both kinds of rules', () => {
		const files = generateXlsxFileContents(DATA, {
			conditionalFormatting: [DATA_BAR_RULE, STYLED_RULE]
		})
		const sheetXml = files['xl/worksheets/sheet1.xml']
		expect(sheetXml).to.include('<cfRule type="dataBar" priority="1">')
		expect(sheetXml).to.include('priority="2"')
	})

	// Validating input could be done in TypeScript.
	// This reduces the bundle size by a tiny little bit.
	// It doesn't validate the other conditional formatting types' input anyway.
	//
	// it('should reject a "dataBar" rule without a `color`', () => {
	// 	expect(() => generateXlsxFileContents(DATA, {
	// 		conditionalFormatting: [{ cellRange: CELL_RANGE, dataBar: {} }]
	// 	})).to.throw('requires a `color`')
	// })

	it('should still reject a rule that is neither a "dataBar" nor a condition', () => {
		expect(() => generateXlsxFileContents(DATA, {
			conditionalFormatting: [{ cellRange: CELL_RANGE, style: { backgroundColor: '#ffcccc' } }]
		})).to.throw('Invalid conditional formatting rule')
	})
})