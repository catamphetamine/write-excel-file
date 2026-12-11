import { describe, it } from 'mocha'

import fs from 'node:fs'
import path from 'node:path'

import createSheetData from './createSheetData.js'

import writeXlsxFile from '../../source/export/writeXlsxFileNode.js'

const FILES = [
	// '200kb.xlsx',
	'1mb.xlsx',
	'10mb.xlsx'
	// '50mb.xlsx'
]

describe('writeXlsxFile (benchmark)', () => {
	// This test case is not written using `async`/`await` syntax to work around the error:
	// "Error: Timeout of 2000ms exceeded."
	it('should write *.xlsx files of different sizes and track the time', () => {
		const test = (fileName) => {
			console.log('--------------------------------------------')
			console.log('Write', '"' + fileName + '"')
			console.log()
			const startedAt = Date.now()
			return writeXlsxFile(createSheetData(fileName), { dateFormat: 'dd-mm-yyyy' })
				.toFile(path.resolve('./test/benchmark/' + fileName))
				.then(() => {
					const timeElapsed = Date.now() - startedAt
					const { size } = fs.statSync(path.resolve('./test/benchmark/' + fileName))
					const sizeMb = size / (1024 * 1024)
					console.log()
					console.log('- Size:', Math.round(sizeMb * 100) / 100, 'MB')
					console.log()
					console.log('Finished', 'in', timeElapsed, 'ms')
				})
		}

		// Wait for `mocha` to output its console logs ("1 passing")
		// so that it doesn't get mixed up with the benchmark log output.
		new Promise((resolve) => {
			setTimeout(resolve, 50)
		})
			.then(async () => {
				for (const fileName of FILES) {
					await test(fileName)
				}
			})
			.then(() => {
				// console.log('Finished')
			}, (error) => {
				console.error(error)
				process.exit(1)
			})
	})
})
