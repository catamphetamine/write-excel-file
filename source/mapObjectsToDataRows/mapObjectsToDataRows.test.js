import { describe, it } from 'mocha'
import { expect } from 'chai'

import mapObjectsToDataRows from './mapObjectsToDataRows.js'

describe('mapObjectsToDataRows', () => {
	it('should convert objects to sheet data', () => {
		// Data as JSON objects
		const objects = [
			{
				name: 'John Smith',
				dateOfBirth: new Date(Date.UTC(2000, 1 - 1, 5)),
				income: 120000,
				married: true
			},
			{
				name: 'Alice Brown',
				dateOfBirth: new Date(Date.UTC(2005, 4 - 1, 3)),
				income: 60000,
				married: false
			}
		]

		// A list of columns in the output sheet
		const columns = [
			{
				header: {
					value: 'Name',
					fontWeight: 'bold'
				},
				// `width` is optional and is measured in characters.
				width: 20,
				// The `cell` function could return not just a `CellObject` but also a `Value`.
				cell: person => person.name
			},
			{
				header: {
					value: 'Name (value)',
					fontWeight: 'bold'
				},
				// The `value` function returns a `Value`.
				value: person => person.name
			},
			{
				header: {
					value: 'Name (value and type)',
					fontWeight: 'bold'
				},
				// The `value` function returns a `Value`.
				value: person => person.name,
				type: String
			},
			{
				header: 'Date of Birth',
				cell: (person) => ({
					value: person.dateOfBirth,
					type: Date, // `type` is optional and will be derived from `value`
					format: 'mm/dd/yyyy'
				})
			},
			{
				header: 'Income',
				cell: (person) => ({
					value: person.income,
					type: Number, // `type` is optional and will be derived from `value`
					format: '#,##0.00'
				})
			},
			{
				header: 'Married',
				cell: (person) => ({
					value: person.married,
					type: Boolean // `type` is optional and will be derived from `value`
				})
			},
			{
				header: undefined, // no header
				cell: () => ({
					value: '(empty)'
				})
			}
		]

		expect(mapObjectsToDataRows(objects, columns)).to.deep.equal([
			[
				{ value: 'Name', fontWeight: 'bold' },
				{ value: 'Name (value)', fontWeight: 'bold' },
				{ value: 'Name (value and type)', fontWeight: 'bold' },
				'Date of Birth',
				'Income',
				'Married',
				null
			],
			[
				'John Smith',
				{ value: 'John Smith', type: undefined },
				{ value: 'John Smith', type: String },
				{ value: new Date('2000-01-05T00:00:00.000Z'), type: Date, format: 'mm/dd/yyyy' },
				{ value: 120000, type: Number, format: '#,##0.00' },
				{ value: true, type: Boolean },
				{ value: '(empty)' }
			],
			[
				'Alice Brown',
				{ value: 'Alice Brown', type: undefined },
				{ value: 'Alice Brown', type: String },
				{ value: new Date('2005-04-03T00:00:00.000Z'), type: Date, format: 'mm/dd/yyyy' },
				{ value: 60000, type: Number, format: '#,##0.00' },
				{ value: false, type: Boolean },
				{ value: '(empty)' }
			]
		])
	})

	it('should convert objects to sheet data (no column titles)', () => {
		// Data as JSON objects
		const objects = [
			{
				name: 'John Smith',
				married: true
			},
			{
				name: 'Alice Brown',
				married: false
			}
		]

		// A list of columns in the output sheet
		const columns = [
			{
				cell: (person) => ({
					value: person.name
				})
			},
			{
				cell: (person) => ({
					value: person.married
				})
			}
		]

		expect(mapObjectsToDataRows(objects, columns)).to.deep.equal([
			[
				{ value: 'John Smith' },
				{ value: true }
			],
			[
				{ value: 'Alice Brown' },
				{ value: false }
			]
		])
	})
})
