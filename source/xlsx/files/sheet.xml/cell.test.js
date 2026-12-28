import { describe, it } from 'mocha'
import { expect } from 'chai'

import getElementXml from '../../helpers/features/getElementXml.js'

import generateCell_ from './cell.js'

describe('generateCell()', () => {
  it('should throw if invalid type was supplied', () => {
    expect(() => generateCell(0, 0, 'Test', 'Unsupported'))
      .to.throw('Invalid cell type in row 1 colum 1: Unsupported')
  })

  it('should reject invalid cell values', () => {
    // number
    for (const number of [NaN, Infinity, -Infinity]) {
      expect(() => generateCell(0, 1, number, Number))
        .to.throw(`Invalid cell value in row 1 colum 2: ${number}. Expected a finite number`)
    }

    // Date
    expect(() => generateCell(0, 1, new Date('abc'), Date, undefined, 123))
      .to.throw('Invalid cell value in row 1 colum 2: Invalid Date. Expected a valid Date')

    // string
    expect(() => generateCell(0, 1, 'a'.repeat(32768), String, undefined, undefined, () => 0))
      .to.throw('Text too long in row 1 colum 2')
    expect(generateCell(0, 1, 'a'.repeat(32767), String, undefined, undefined, () => 0))
      .to.equal('<c r="B1" t="s"><v>0</v></c>')
  })

  describe('Create a cell of type String', () => {
    it('should create a cell', () => {
      expect(generateCell(0, 0, 'Test', String, undefined, undefined, () => 0)).to.equal(
        '<c r="A1" t="s"><v>0</v></c>'
      )
    })

    it('should create a cell with a formula (with pre-computed value) and a cell style ID', () => {
      const cellStyleId = 123
      expect(generateCell(0, 1, 'a b', String, 'CONCATENATE(A2," ",B2)', cellStyleId, () => 0))
        .to.equal(`<c r="B1" s="${cellStyleId}" t="str"><f>CONCATENATE(A2," ",B2)</f><v>a b</v></c>`)
    })

    it('should create a cell with a formula (with no pre-computed value) and a cell style ID', () => {
      const cellStyleId = 123
      expect(generateCell(0, 1, null, String, 'CONCATENATE(A2," ",B2)', cellStyleId, () => 0))
        .to.equal(`<c r="B1" s="${cellStyleId}" t="str"><f>CONCATENATE(A2," ",B2)</f></c>`)
    })
  })

  describe('Create a cell of type Number', () => {
    it('should create a cell', () => {
      expect(generateCell(0, 1, 1000, Number))
        .to.equal('<c r="B1"><v>1000</v></c>')
    })

    it('should create a cell with a cell style ID', () => {
      const cellStyleId = 123
      expect(generateCell(0, 1, 1000, Number, undefined, cellStyleId))
        .to.equal(`<c r="B1" s="${cellStyleId}"><v>1000</v></c>`)
    })

    it('should create a cell with a formula (with pre-computed value) and a cell style ID', () => {
      const cellStyleId = 123
      expect(generateCell(0, 1, 1000, Number, 'AVERAGE(A1:A10)', cellStyleId))
        .to.equal(`<c r="B1" s="${cellStyleId}"><f>AVERAGE(A1:A10)</f><v>1000</v></c>`)
    })

    it('should create a cell with a formula (with no pre-computed value) and a cell style ID', () => {
      const cellStyleId = 123
      expect(generateCell(0, 1, null, Number, 'AVERAGE(A1:A10)', cellStyleId))
        .to.equal(`<c r="B1" s="${cellStyleId}"><f>AVERAGE(A1:A10)</f></c>`)
    })
  })

  describe('Create a cell of type Date', () => {
    it('should throw if no date format was supplied', () => {
      expect(() => generateCell(0, 0, new Date(Date.UTC(2020, 11, 30)), Date))
        .to.throw('No `format`')
    })

    it('should create a cell', () => {
      const cellStyleId = 123
      expect(generateCell(0, 0, new Date(Date.UTC(2020, 11, 30)), Date, undefined, cellStyleId, () => 0))
        .to.equal(`<c r="A1" s="${cellStyleId}"><v>44195</v></c>`)
    })

    it('should create an empty cell (`null`) (has custom style)', () => {
      const cellStyleId = 123
      expect(generateCell(0, 0, null, Date, undefined, cellStyleId, () => 0))
        .to.equal('<c r="A1" s="123"/>')
    })

    it('should create an empty cell (`null`) (no custom style)', () => {
      const cellStyleId = undefined
      expect(generateCell(0, 0, null, Date, undefined, cellStyleId, () => 0))
        .to.equal('')
    })

    it('should create a cell with a formula (with pre-computed value) and a cell style ID', () => {
      const cellStyleId = 123
      expect(generateCell(0, 1, new Date(Date.UTC(2026, 11, 31)), Date, 'DATE(2026,12,31)', cellStyleId))
        .to.equal(`<c r="B1" s="${cellStyleId}"><f>DATE(2026,12,31)</f><v>46387</v></c>`)
    })

    it('should create a cell with a formula (with no pre-computed value) and a cell style ID', () => {
      const cellStyleId = 123
      expect(generateCell(0, 1, null, Date, 'DATE(2026,12,31)', cellStyleId))
        .to.equal(`<c r="B1" s="${cellStyleId}"><f>DATE(2026,12,31)</f></c>`)
    })
  })

  describe('Create a cell of type Boolean', () => {
    it('should create a cell', () => {
      expect(generateCell(0, 0, true, Boolean, undefined, undefined, () => 0)).to.equal(
        '<c r="A1" t="b"><v>1</v></c>'
      )
    })

    it('should create a cell with a formula (with pre-computed value) and a cell style ID', () => {
      const cellStyleId = 123
      expect(generateCell(0, 1, true, Boolean, 'AND(A2>0,B2<100)', cellStyleId))
        .to.equal(`<c r="B1" s="${cellStyleId}" t="b"><f>AND(A2&gt;0,B2&lt;100)</f><v>1</v></c>`)
    })

    it('should create a cell with a formula (with no pre-computed value) and a cell style ID', () => {
      const cellStyleId = 123
      expect(generateCell(0, 1, null, Boolean, 'AND(A2>0,B2<100)', cellStyleId))
        .to.equal(`<c r="B1" s="${cellStyleId}" t="b"><f>AND(A2&gt;0,B2&lt;100)</f></c>`)
    })
  })
})

function generateCell(
  rowIndex,
  columnIndex,
  value,
  type,
  formula,
  cellStyleId, // There are test cases specifically with `cellStyleId: undefined`.
  findOrCreateSharedString
) {
  return generateCell_(
    tag,
    columnIndex,
    rowIndex,
    value,
    type,
    formula,
    cellStyleId,
    findOrCreateSharedString
  )
}

function tag(tagName, attributes, innerXml) {
  return getElementXml('xl/worksheets/sheet{id}.xml', tagName, attributes, innerXml, 0, {}, {}, [])
}