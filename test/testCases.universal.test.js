import path from 'node:path'
import fs from 'node:fs'
import { Buffer } from 'node:buffer'

import writeXlsxFile from '../source/export/writeXlsxFileUniversal.js'

import TEST_CASES from './testCases.js'
import runTestCases from './runTestCases.js'

const OUTPUT_DIRECTORY = path.resolve('./test-output')

describe('writeXlsxFile (test cases) (/universal)', function() {
	it('should generate *.xlsx files', async function() {
		// Run test cases.
		await runTestCases(TEST_CASES, {
			writeXlsxFile
		})
	})

	it('should write an *.xlsx file', async function() {
		// Empty string passed as sheet name.
		// https://gitlab.com/catamphetamine/write-excel-file/-/issues/49
		// Doesn't throw an error because it autogenerates a sheet name in such case.
		const arrayBuffer = await writeXlsxFile(
			[[1, 2, 3], [4, 5, 6]]
		).toArrayBuffer()

		const filePath = path.join(OUTPUT_DIRECTORY, 'universal-single-thread-export' + '.xlsx')

		fs.writeFileSync(filePath, Buffer.from(arrayBuffer))
	})
})
