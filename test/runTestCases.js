export default async function runTestCases(TEST_CASES, {
	writeXlsxFile,
	handleResult
}) {
	// Run test cases.
	for (const testCaseId of Object.keys(TEST_CASES)) {
		// console.log(`Running test case "${testCaseId}"`)
		const testCase = TEST_CASES[testCaseId]
		console.log('      ' + testCaseId)
		try {
			if (testCase.run) {
				await testCase.run({ writeXlsxFile })
			} else if (testCase.args) {
				const [arg1, arg2, ...argsRest] = testCase.args()
				const result = writeXlsxFile.apply(this, [arg1, arg2, ...argsRest])
				if (handleResult) {
					await handleResult(result, testCaseId)
				}
			} else {
				throw new Error(`Unsupported test case object:\n${JSON.stringify(testCase, null, 2)}`)
			}
		} catch (error) {
			console.error(`Error while running test case "${testCaseId}":`)
			throw error
		}
	}
}