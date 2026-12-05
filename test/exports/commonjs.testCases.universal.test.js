import writeXlsxFile from '../../universal/index.cjs'

import TEST_CASES from '../testCases.js'

import runTestCases from '../runTestCases.js'

describe('writeXlsxFile (/universal) (commonjs)', function() {
	it('should write *.xlsx files', async function() {
		// Increase the default timeout of `2000` ms.
		this.timeout(10000)
		// Run test cases.
		await runTestCases(TEST_CASES, {
			writeXlsxFile
		})
	})
})