// This file was originally submitted by Arthur Duarte:
// https://gitlab.com/catamphetamine/write-excel-file/-/merge_requests/11

import { describe, it } from 'mocha'
import { expect } from 'chai'

import generateXlsxFileContents from '../generateXlsxFileContents.js'
import printedPageHeaderFooter from './printedPageHeaderFooter.js'

const DATA_ROWS = [
	['Product', 'Stock'],
	['Widget A', 5]
]

const SHEET_PATH = 'xl/worksheets/sheet1.xml'

function generateXlsxFileContentsWithHeaderOrFooter(sheetOptions, data = DATA_ROWS) {
	return generateXlsxFileContents(data, sheetOptions, { features: [printedPageHeaderFooter] })[SHEET_PATH]
}

describe('printedPageHeaderFooter', () => {
	it('should not add a <headerFooter/> element when the options are not passed', () => {
		expect(generateXlsxFileContentsWithHeaderOrFooter({})).to.not.include('<headerFooter')
	})

	it('should not add a <headerFooter/> element when all sections are empty', () => {
		const xml = generateXlsxFileContentsWithHeaderOrFooter({
			printedPageHeader: {},
			printedPageFooter: { left: '', center: undefined }
		})
		expect(xml).to.not.include('<headerFooter')
	})

	it('should add an <oddHeader/> element', () => {
		const xml = generateXlsxFileContentsWithHeaderOrFooter({ printedPageHeader: { left: 'DOC-001', center: 'Budget', right: '2026' } })
		expect(xml).to.include('<headerFooter><oddHeader>&amp;LDOC-001&amp;CBudget&amp;R2026</oddHeader></headerFooter>')
	})

	it('should add an <oddFooter/> element with only the sections that are present', () => {
		const xml = generateXlsxFileContentsWithHeaderOrFooter({ printedPageFooter: { center: 'Page &P of &N' } })
		expect(xml).to.include('<headerFooter><oddFooter>&amp;CPage &amp;P of &amp;N</oddFooter></headerFooter>')
	})

	it('should add both elements, the header first', () => {
		const xml = generateXlsxFileContentsWithHeaderOrFooter({
			printedPageHeader: { left: '&A' },
			printedPageFooter: { right: '&D' }
		})
		expect(xml).to.include('<headerFooter><oddHeader>&amp;L&amp;A</oddHeader><oddFooter>&amp;R&amp;D</oddFooter></headerFooter>')
	})

	it('should escape XML special characters other than the ampersand codes', () => {
		const xml = generateXlsxFileContentsWithHeaderOrFooter({ printedPageHeader: { center: 'A < B > C' } })
		expect(xml).to.include('<oddHeader>&amp;CA &lt; B &gt; C</oddHeader>')
	})

	it('should support a literal ampersand written as `&&`', () => {
		const xml = generateXlsxFileContentsWithHeaderOrFooter({ printedPageHeader: { center: 'R&&D' } })
		expect(xml).to.include('<oddHeader>&amp;CR&amp;&amp;D</oddHeader>')
	})

	it('should support font, font size, color and switch codes', () => {
		const xml = generateXlsxFileContentsWithHeaderOrFooter({ printedPageHeader: { center: '&"Arial,Bold"&12&KFF0000&B&U Title' } })
		expect(xml).to.include('<oddHeader>&amp;C&amp;"Arial,Bold"&amp;12&amp;KFF0000&amp;B&amp;U Title</oddHeader>')
	})

	it('should place the element after <pageSetup/> and before the end of the sheet', () => {
		// `<pageSetup/>` is only written when the sheet has an orientation.
		const xml = generateXlsxFileContentsWithHeaderOrFooter({
			orientation: 'landscape',
			printedPageHeader: { left: 'A' }
		})
		expect(xml.indexOf('<pageSetup')).to.be.above(-1)
		expect(xml.indexOf('<headerFooter')).to.be.above(xml.indexOf('<pageSetup'))
		expect(xml.indexOf('<headerFooter')).to.be.below(xml.indexOf('</worksheet>'))
	})

	it('should replace an existing <headerFooter/> element', () => {
		const feature = {
			files: {
				transform: {
					'xl/worksheets/sheet{id}.xml': {
						transform: xml => xml.replace('</worksheet>', '<headerFooter><oddHeader>old</oddHeader></headerFooter></worksheet>')
					}
				}
			}
		}

		const xml = generateXlsxFileContents(
			DATA_ROWS,
			{ printedPageHeader: { left: 'new' } },
			{ features: [feature, printedPageHeaderFooter] }
		)[SHEET_PATH]

		expect(xml).to.not.include('old')
		expect(xml.match(/<headerFooter>/g)).to.have.length(1)
		expect(xml).to.include('<oddHeader>&amp;Lnew</oddHeader>')
	})

	it('should apply options to each sheet separately', () => {
		const files = generateXlsxFileContents([
			{ data: DATA_ROWS, sheet: 'First', printedPageHeader: { left: 'One' } },
			{ data: DATA_ROWS, sheet: 'Second' }
		], { features: [printedPageHeaderFooter] })

		expect(files['xl/worksheets/sheet1.xml']).to.include('<oddHeader>&amp;LOne</oddHeader>')
		expect(files['xl/worksheets/sheet2.xml']).to.not.include('<headerFooter')
	})

	it('should treat `&D` as the date field and not as a literal ampersand', () => {
		const xml = generateXlsxFileContentsWithHeaderOrFooter({ printedPageHeader: { center: 'R&D' } })
		expect(xml).to.include('<oddHeader>&amp;CR&amp;D</oddHeader>')
	})

	it('should throw on a lone ampersand that is not a known code', () => {
		expect(() => generateXlsxFileContentsWithHeaderOrFooter({ printedPageHeader: { center: 'AT&Q' } })).to.throw('not a valid code')
		expect(() => generateXlsxFileContentsWithHeaderOrFooter({ printedPageHeader: { center: 'Fish & Chips' } })).to.throw('not a valid code')
		expect(() => generateXlsxFileContentsWithHeaderOrFooter({ printedPageHeader: { center: 'trailing &' } })).to.throw('not a valid code')
	})

	it('should throw on section codes and the picture code inside a section', () => {
		expect(() => generateXlsxFileContentsWithHeaderOrFooter({ printedPageHeader: { center: 'a&Lb' } })).to.throw('`left`, `center` and `right`')
		expect(() => generateXlsxFileContentsWithHeaderOrFooter({ printedPageHeader: { left: '&G' } })).to.throw('not supported')
	})

	it('should throw on invalid input', () => {
		expect(() => generateXlsxFileContentsWithHeaderOrFooter({ printedPageHeader: 'text' })).to.throw('expected object')
		expect(() => generateXlsxFileContentsWithHeaderOrFooter({ printedPageHeader: [] })).to.throw('expected object')
		// expect(() => generateXlsxFileContentsWithHeaderOrFooter({ printedPageHeader: { middle: 'x' } })).to.throw('unknown properties: "middle"')
		// expect(() => generateXlsxFileContentsWithHeaderOrFooter({ printedPageHeader: { left: 1 } })).to.throw('must be a string')
	})

	it('should throw when the string is longer than 255 characters', () => {
		expect(() => generateXlsxFileContentsWithHeaderOrFooter({ printedPageHeader: { center: 'x'.repeat(254) } })).to.throw('too long')
		expect(() => generateXlsxFileContentsWithHeaderOrFooter({ printedPageHeader: { center: 'x'.repeat(253) } })).to.not.throw()
	})

	it('should not add the element without the feature', () => {
		const xml = generateXlsxFileContents(DATA_ROWS, { printedPageHeader: { left: 'A' } })[SHEET_PATH]
		expect(xml).to.not.include('<headerFooter')
	})
})
