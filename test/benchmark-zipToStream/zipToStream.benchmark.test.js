import fs from 'node:fs'
import { finished } from 'node:stream/promises'

import zipToStreamUsingFflate from '../../source/zip/zipToStream.fflate.js'
import zipToStreamUsingArchiver from '../../source/zip/zipToStream.archiver.js'

import generateXlsxFileContents from '../../source/xlsx/generateXlsxFileContents.js'
import convertFilesContentToUint8Arrays from '../../source/export/convertFilesContentToUint8Arrays.js'
import convertFileContentToUint8ArrayNode from '../../source/export/convertFileContentToUint8ArrayNode.js'

import createSheetData from '../benchmark/createSheetData.js'

const IMPLEMENTATIONS =  [{
	name: 'fflate',
	zipToStream: zipToStreamUsingFflate
}, {
	name: 'archiver',
	zipToStream: zipToStreamUsingArchiver
}]

describe('zipToStream (benchmark)', () => {
	it('should compare different implementations', async function() {
		// Increase the default timeout of `2000` ms.
		this.timeout(10000)

		// Generate sheet data.
		console.log()
		console.log('Generate data:')
		const sheetData = createSheetData('10mb')
		// Generate the sub-files inside the `.xlsx` file.
		const filesAsStrings = generateXlsxFileContents(sheetData, { dateFormat: 'yyyy-mm-dd' })

		console.log()
		console.log('Zip data:')

		for (const { name, zipToStream } of IMPLEMENTATIONS) {
			// Convert files' content to `Uint8Array`s.
			//
			// For some strange reason, if this conversion is moved out of the `for .. of` loop,
			// the benchmark results become weird: the first zipper implementation returns the correct time,
			// but any subsequent ones return an abnormally low time, as if their job is somehow made easier
			// by that first zipper implemenation having finished its work or something.
			//
			// So don't move this `const files = ...` line outside of this `for ... of` loop.
			//
			const files = await convertFilesContentToUint8Arrays(filesAsStrings, convertFileContentToUint8ArrayNode)

			const startedAt = Date.now()

			const stream = zipToStream(files)
			// Discards incoming data entirely and forces the stream into flowing mode
			stream.resume()
			await finished(stream)

			const timeElapsed = Date.now() - startedAt
			console.log('-', name, 'finished', 'in', timeElapsed, 'ms')
		}
	})
})