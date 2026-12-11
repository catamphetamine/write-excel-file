// This file was originally submitted by Marco "Gatto" Boffo:
// https://github.com/catamphetamine/write-excel-file/pull/19

import { describe, it } from 'mocha'
import { expect } from 'chai'

import generateXlsxFileContents from '../generateXlsxFileContents.js'

const DATA_ROWS = [
	['Product', 'Stock', 'Status'],
	['Widget A', 5, 'Low'],
	['Widget B', 120, 'OK']
]

const AUTO_FILTER = {
	from: { row: 1, column: 1 },
	to: { row: 3, column: 3 }
}

describe('autoFilter', () => {
	it('should not add an <autoFilter/> element when the option is not passed', () => {
		const files = generateXlsxFileContents(DATA_ROWS, {})
		expect(files['xl/worksheets/sheet1.xml']).to.not.include('<autoFilter')
		expect(files['xl/workbook.xml']).to.include('<definedNames/>')
	})

	it('should throw an error when `autoFilter: true` and not JSON objects input', () => {
		expect(() => {
			generateXlsxFileContents(DATA_ROWS, { autoFilter: true, columns: [{ width: 10 }] })
		}).to.throw('Column count unknown')
	})

	it('should add an <autoFilter/> element with a relative cell range (`autoFilter: true`)', () => {
		const files = generateXlsxFileContents(DATA_ROWS, {
			autoFilter: true,
			columns: [{
				width: 10, value: object => object.a
			}, {
				width: 20, value: object => object.b
			}]
		})
		expect(files['xl/worksheets/sheet1.xml']).to.include('<autoFilter ref="A1:B3"/>')
	})

	it('should add an <autoFilter/> element with a relative cell range', () => {
		const files = generateXlsxFileContents(DATA_ROWS, { autoFilter: AUTO_FILTER })
		expect(files['xl/worksheets/sheet1.xml']).to.include('<autoFilter ref="A1:C3"/>')
	})

	it('should add a hidden "_xlnm._FilterDatabase" defined name with an absolute cell range', () => {
		const files = generateXlsxFileContents(DATA_ROWS, { sheet: 'Stock', autoFilter: AUTO_FILTER })
		expect(files['xl/workbook.xml']).to.include(
			'<definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">\'Stock\'!$A$1:$C$3</definedName></definedNames>'
		)
	})

	it('should quote a sheet name containing a space and escape a single quote inside it', () => {
		const files = generateXlsxFileContents(DATA_ROWS, { sheet: "Bob's Stock", autoFilter: AUTO_FILTER })
		// A single quote inside a sheet name is escaped by doubling it.
		// It doesn't require any XML escaping because it is a text content of an element
		// rather than an attribute value.
		expect(files['xl/workbook.xml']).to.include(
			'hidden="1">\'Bob\'\'s Stock\'!$A$1:$C$3</definedName>'
		)
	})

	it('should set a "localSheetId" per sheet and skip sheets without an auto filter', () => {
		const files = generateXlsxFileContents([
			{ data: DATA_ROWS, sheet: 'First' },
			{ data: DATA_ROWS, sheet: 'Second', autoFilter: AUTO_FILTER }
		])
		expect(files['xl/worksheets/sheet1.xml']).to.not.include('<autoFilter')
		expect(files['xl/worksheets/sheet2.xml']).to.include('<autoFilter ref="A1:C3"/>')
		expect(files['xl/workbook.xml']).to.include('localSheetId="1"')
		expect(files['xl/workbook.xml']).to.not.include('localSheetId="0"')
	})

	// The `.xlsx` specification dictates the order of the elements inside a `<worksheet/>` element,
	// and Excel refuses to open a file whose elements are out of order.
	it('should place the <autoFilter/> element in the order dictated by the specification', () => {
		const files = generateXlsxFileContents(
			[
				[{ value: 'Report', columnSpan: 3 }, null, null],
				['Product', 'Stock', 'Status'],
				['Widget A', 5, 'Low']
			],
			{
				autoFilter: { from: { row: 2, column: 1 }, to: { row: 3, column: 3 } },
				stickyRowsCount: 2,
				conditionalFormatting: [{
					cellRange: { from: { row: 3, column: 2 }, to: { row: 3, column: 2 } },
					condition: { operator: '<=', value: 10 },
					style: { backgroundColor: '#FFCCCC' }
				}]
			}
		)

		const sheetXml = files['xl/worksheets/sheet1.xml']

		const indexOf = (element) => {
			const index = sheetXml.indexOf(element)
			expect(index, `${element} not found`).to.be.above(-1)
			return index
		}

		// `<sheetViews/>` < `<sheetData/>` < `<autoFilter/>` < `<mergeCells/>` < `<conditionalFormatting/>`.
		expect(indexOf('<sheetViews>')).to.be.below(indexOf('<sheetData>'))
		expect(indexOf('</sheetData>')).to.be.below(indexOf('<autoFilter'))
		expect(indexOf('<autoFilter')).to.be.below(indexOf('<mergeCells'))
		expect(indexOf('<mergeCells')).to.be.below(indexOf('<conditionalFormatting'))
	})
})