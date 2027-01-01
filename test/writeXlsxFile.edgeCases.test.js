import path from 'node:path'
import fs from 'node:fs'
import { Buffer } from 'node:buffer'

import writeXlsxFile from '../source/export/writeXlsxFileUniversal.js'

const OUTPUT_DIRECTORY = path.resolve('./test-output')

describe('writeXlsxFile (edge cases)', function() {
	it('should autogenerate sheet name when it\'s an empty string', async function() {
		// Empty string passed as sheet name.
		// https://gitlab.com/catamphetamine/write-excel-file/-/issues/49
		// Doesn't throw an error because it autogenerates a sheet name in such case.
		const arrayBuffer = await writeXlsxFile(
			[[1, 2, 3], [4, 5, 6]],
			{ sheet: '' }
		).toArrayBuffer()

		const filePath = path.join(OUTPUT_DIRECTORY, 'universal-export-sheet-name-is-empty' + '.xlsx')

		fs.writeFileSync(filePath, Buffer.from(arrayBuffer))
	})

	it('should not allow a sheet name that is too long', async function() {
		// Sheet name too long.
		// https://gitlab.com/catamphetamine/write-excel-file/-/issues/49
		await shouldThrow('Sheet name too long', async () => {
			await writeXlsxFile([[1, 2, 3], [4, 5, 6]], {
				columns: [{}],
				sheet: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'
			}).toBlob()
		})
	})

	it('should not allow a sheet name that contains illegal characters', async function() {
		// Illegal sheet name characters.
		// https://gitlab.com/catamphetamine/write-excel-file/-/issues/49
		await shouldThrow('illegal', async () => {
			await writeXlsxFile([[1, 2, 3], [4, 5, 6]], {
				columns: [{}],
				sheet: 'a/b'
			}).toBlob()
		})
	})

	it('should not allow a sheet name that starts or ends with an apostrophe', async function() {
		// Excel can't open a file with such a sheet name.
		for (const sheet of ["'Data", "Data'", "'"]) {
			await shouldThrow('apostrophe', async () => {
				await writeXlsxFile([[1, 2, 3]], { sheet }).toBlob()
			})
		}
		// An apostrophe in the middle is fine.
		await writeXlsxFile([[1, 2, 3]], { sheet: "Bob's" }).toBlob()
	})

	it('should not allow a sheet named "History"', async function() {
		// "History" is a reserved word in Excel.
		// https://support.microsoft.com/en-US/Excel/rename-a-worksheet
		for (const sheet of ['History', 'history', 'HISTORY']) {
			await shouldThrow('reserved word', async () => {
				await writeXlsxFile([[1, 2, 3]], { sheet }).toBlob()
			})
		}
		// A name that merely contains the word is fine.
		await writeXlsxFile([[1, 2, 3]], { sheet: 'Order history' }).toBlob()
	})

	it('should not allow duplicate sheet names, ignoring case', async function() {
		// Excel can't open a file with two sheets named "Data" and "data".
		for (const [sheet1, sheet2] of [['Data', 'Data'], ['Data', 'data'], ['Ä', 'ä'], [undefined, 'Sheet1']]) {
			await shouldThrow('Duplicate sheet name', async () => {
				await writeXlsxFile([
					{ sheet: sheet1, data: [[1, 2, 3]] },
					{ sheet: sheet2, data: [[4, 5, 6]] }
				]).toBlob()
			})
		}
		await writeXlsxFile([
			{ sheet: 'Data', data: [[1, 2, 3]] },
			{ sheet: 'Data 2', data: [[4, 5, 6]] }
		]).toBlob()
	})

	it('should not allow a cell with `formula` but no `type`', async function() {
		await shouldThrow('`type` missing for `formula`', async () => {
			await writeXlsxFile(
				[['Sum', 1, 2], ['Result', { formula: 'SUM(A2,B2)' }]]
			).toBlob()
		})
	})
})

async function shouldThrow(message, func) {
	try {
		await func()
		throw new Error('Must throw an error')
	} catch (error) {
		if (error.message.includes(message)) {
			// The error is the expected one.
		} else {
			console.error(error)
			throw new Error(`Expected the error message "${error.message}" to contain "${message}"`)
		}
	}
}