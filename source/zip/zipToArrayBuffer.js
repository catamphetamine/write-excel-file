// `fflate` uses "synchronous" compressor on individual files that're under `160KB`
// (or when the compression level is too low), and an "asynchronous" (web worker)
// compressor otherwise, as it can be seen from the source code of the `zip()` function.
// This is because using web workers comes with an overhead of
// both creating a new worker and sending data back and forth.
//
import { zip } from 'fflate'

/**
 * Creates a `*.zip` file from a map of files.
 * @param  {Record<string,Uint8Array>} files
 * @return {Promise<ArrayBuffer>} Promise of `*.zip` file data.
 */
export default function zipToArrayBuffer(files) {
	// `fflate` is written in an environment-agnostic way
	// so it doesn't use Node.js's `Buffer` class, which means
	// that accessing `.buffer` property is fine and doesn't come
	// with any unexpected quirks like "shared buffer".
	return zipAsync(files).then(uint8Array => uint8Array.buffer)
}

function zipAsync(files) {
	return new Promise((resolve, reject) => {
    // `zip()` will resort to "synchronous" compression in an edge case:
    // * When an individual file size is less than `160KB`.
		zip(files, (error, uint8Array) => {
			if (error) {
				reject(error)
			} else {
				resolve(uint8Array)
			}
		})
	})
}