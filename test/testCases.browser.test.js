import writeXlsxFile from '../source/export/writeXlsxFileBrowser.js'

import TEST_CASES from './testCases.js'
import runTestCases from './runTestCases.js'

describe('writeXlsxFile (test cases) (/browser)', function() {
	it('should generate *.xlsx files', async function() {
		// Run test cases.
		await runTestCases(TEST_CASES, {
			writeXlsxFile
		})
	})
})