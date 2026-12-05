import path from 'node:path'
import fs from 'node:fs'

import writeXlsxFile from '../source/export/writeXlsxFileUniversal.js'

const OUTPUT_DIRECTORY = path.resolve('./test-output')

describe('writeXlsxFile (edge cases)', function() {
	it('should autogenerate sheet name when it\'s an empty string', async function() {
		// Empty string passed as sheet name.
		// https://gitlab.com/catamphetamine/write-excel-file/-/issues/49
		// Doesn't throw an error because it autogenerates a sheet name in such case.
		const blob = await writeXlsxFile(
			[[1, 2, 3], [4, 5, 6]],
			{ sheet: '' }
		).toBlob()

		const filePath = path.join(OUTPUT_DIRECTORY, 'universal-export-sheet-name-is-empty' + '.xlsx')

		fs.writeFileSync(filePath, await blob.bytes())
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