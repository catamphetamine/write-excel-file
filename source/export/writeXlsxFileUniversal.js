import convertFileContentToUint8Array from './convertFileContentToUint8ArrayUniversal.js'

import zipToArrayBuffer from '../zip/zipToArrayBuffer.js'
import zipToArrayBufferSync from '../zip/zipToArrayBufferSync.js'

import convertFilesContentToUint8Arrays from './convertFilesContentToUint8Arrays.js'
import convertArrayBufferToXlsxBlob from './convertArrayBufferToXlsxBlob.js'
import generateXlsxFileContents from '../xlsx/generateXlsxFileContents.js'

// This function doesn't use `async`/`await` in order to avoid adding `@babel/runtime` to `dependencies`.
// https://gitlab.com/catamphetamine/write-excel-file/-/issues/105

/**
 * Creates an `*.xlsx` file.
 * @param {SheetData|Object[]|Sheet[]} arg1
 * @param {object} arg2 — If `arg1` is `SheetData`, `arg2` is `SheetOptions` and `arg3` is `Options`. If `arg1` is `Sheet[]`, `arg2` is `Options`.
 * @param {object} [arg3] — If `arg1` is `SheetData`, `arg2` is `SheetOptions` and `arg3` is `Options`. If `arg1` is `Sheet[]`, `arg2` is `Options`.
 * @returns {object} Returns an object with `async` methods: `toArrayBuffer()`, `toBlob()`.
 */
export default function writeXlsxFile(arg1, arg2, arg3) {
	return writeXlsxFile_(false, arg1, arg2, arg3)
}

/**
 * Creates an `*.xlsx` file, with multi-threading by default.
 * @param {boolean} [isSingleThread]
 * @param {SheetData|Object[]|Sheet[]} arg1
 * @param {object} arg2 — If `arg1` is `SheetData`, `arg2` is `SheetOptions` and `arg3` is `Options`. If `arg1` is `Sheet[]`, `arg2` is `Options`.
 * @param {object} [arg3] — If `arg1` is `SheetData`, `arg2` is `SheetOptions` and `arg3` is `Options`. If `arg1` is `Sheet[]`, `arg2` is `Options`.
 * @returns {object} Returns an object with `async` methods: `toArrayBuffer()`, `toBlob()`.
 */
export function writeXlsxFile_(isSingleThread, arg1, arg2, arg3) {
  const dontUseWorkers = arg2 && arg2.worker === false || arg3 && arg3.worker === false

	const createArrayBuffer = () => (isSingleThread ? generateXlsxFileSync : (dontUseWorkers ? generateXlsxFileSync : generateXlsxFileAsync))(arg1, arg2, arg3, convertFileContentToUint8Array)

	return {
		toArrayBuffer: createArrayBuffer,

		toBlob() {
			return createArrayBuffer().then(convertArrayBufferToXlsxBlob)
		}
	}
}

/**
 * @return {Promise<ArrayBuffer>}
 */
function generateXlsxFile(
	arg1,
	arg2,
	arg3,
	convertFileContentToUint8Array,
	createZipArchiveAsArrayBuffer
) {
	return convertFilesContentToUint8Arrays(
		// Generate the files inside the `.xlsx` file.
		generateXlsxFileContents(arg1, arg2, arg3),
		convertFileContentToUint8Array
	).then(
		// Create a `.zip` archive with the files.
		// An `.xlsx` file is just a `.zip` archive with an `.xlsx` file extension.
		createZipArchiveAsArrayBuffer
	)
}

/**
 * Generates an *.xlsx file "synchronously".
 * @return {Promise<ArrayBuffer>}
 */
export function generateXlsxFileSync(arg1, arg2, arg3, convertFileContentToUint8Array) {
	return generateXlsxFile(arg1, arg2, arg3, convertFileContentToUint8Array, zipToArrayBufferSync)
}

/**
 * Generates an *.xlsx file "asynchronously".
 * @return {Promise<ArrayBuffer>}
 */
export function generateXlsxFileAsync(arg1, arg2, arg3, convertFileContentToUint8Array) {
	return generateXlsxFile(arg1, arg2, arg3, convertFileContentToUint8Array, zipToArrayBuffer)
}