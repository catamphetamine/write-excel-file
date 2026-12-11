import path from 'node:path'
import fs from 'node:fs'
import { writeFile } from 'node:fs/promises'

import writeXlsxFile from '../source/export/writeXlsxFileNode.js'

import TEST_CASES from './testCases.node.js'
import runTestCases from './runTestCases.js'

const OUTPUT_DIRECTORY = path.resolve('./test-output')

describe('writeXlsxFile (test cases) (/node)', function() {
  before(() => {
    clearFolder(OUTPUT_DIRECTORY)
  })

  it('should generate *.xlsx files', async function() {
    // if (!fs.existsSync(OUTPUT_DIRECTORY)) {
    //   fs.mkdirSync(OUTPUT_DIRECTORY)
    // }

    // Run test cases.
    await runTestCases(TEST_CASES, {
      writeXlsxFile,
      handleResult: async (result, testCaseId) => {
        await result.toFile(path.join(OUTPUT_DIRECTORY, testCaseId + '.xlsx'))
      }
    })
  })

  it('should return a stream', async () => {
    const filePath = path.join(OUTPUT_DIRECTORY, 'node-return-stream' + '.xlsx')
    const outputStream = fs.createWriteStream(filePath)

    await new Promise(async (resolve, reject) => {
      const stream = await writeXlsxFile([['a', 'b', 'c'], [1, 2, 3]]).toStream()

      stream.pipe(outputStream)
      stream.on('end', function () {
        console.log('Readable stream ended')
      })
      stream.on('error', function (error) {
        reject(error)
      })

      outputStream.on('close', function() {
        console.log('Output stream closed')
        resolve()
      })
    })
  })

  it('should write to output stream', async () => {
    const filePath = path.join(OUTPUT_DIRECTORY, 'node-write-to-output-stream' + '.xlsx')
    const outputStream = fs.createWriteStream(filePath)
    await writeXlsxFile([['a', 'b', 'c'], [1, 2, 3]]).toStream(outputStream)
  })

  it('should return a Buffer', async () => {
    const filePath = path.join(OUTPUT_DIRECTORY, 'node-return-buffer' + '.xlsx')
    const buffer = await writeXlsxFile([['a', 'b', 'c'], [1, 2, 3]]).toBuffer()
    if (!(buffer instanceof Buffer)) {
      throw new Error('Not a Buffer')
    }
    await writeFile(filePath, buffer)
  })

  it('should return an ArrayBuffer', async () => {
    const filePath = path.join(OUTPUT_DIRECTORY, 'node-return-arraybuffer' + '.xlsx')
    const arrayBuffer = await writeXlsxFile([['a', 'b', 'c'], [1, 2, 3]]).toArrayBuffer()
    if (!(arrayBuffer instanceof ArrayBuffer)) {
      throw new Error('Not an ArrayBuffer')
    }
    await writeFile(filePath, Buffer.from(arrayBuffer))
  })
})

async function clearFolder(folderPath) {
  fs.rmSync(folderPath, { recursive: true, force: true })
  fs.mkdirSync(folderPath, { recursive: true })
}