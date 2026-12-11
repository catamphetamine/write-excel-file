import { describe, it } from 'mocha'
import { expect } from 'chai'

import getElementXml from '../../helpers/features/getElementXml.js'

import generateRow from './row.js'

describe('generateRow()', () => {
  it('Should create one row from given data', () => {
    const findOrCreateCellStyle = () => {
      return
    }

    const findOrCreateSharedString = (string) => {
      return 0
    }

    const hasDefaultFont = true
    const dateFormat = undefined
    const features = []

    expect(generateRow(
      tag,
      [
        { value: 'Test', type: String },
        { value: 1000, type: Number }
      ],
      0,
      findOrCreateCellStyle,
      findOrCreateSharedString,
      hasDefaultFont,
      dateFormat,
      features
    )).to.equal(
      // '<row r="1"><c r="A1" t="inlineStr"><is><t>Test</t></is></c><c r="B1"><v>1000</v></c></row>'
    	'<row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1"><v>1000</v></c></row>'
    )
  })
})

function tag(tagName, attributes, innerXml) {
  return getElementXml('xl/worksheets/sheet{id}.xml', tagName, attributes, innerXml, 0, {}, {}, [])
}