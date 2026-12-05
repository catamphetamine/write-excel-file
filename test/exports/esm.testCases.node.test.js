import writeXlsxFile from '../../node/index.js'

import TEST_CASES from '../testCases.node.js'

import runTestCases from '../runTestCases.js'

describe('writeXlsxFile (/node) (esm)', function() {
	it('should write *.xlsx files', async function() {
		// Increase the default timeout of `2000` ms.
		this.timeout(10000)
		// Run test cases.
		await runTestCases(TEST_CASES, {
			writeXlsxFile
		})
	})
})