// `fflate`'s `Zip` class is used to output a `.zip` archive in a "streaming" fashion.
//
// For compression, it uses `ZipDeflate` class, which enables DEFLATE compression algorithm.
// In the comments to `ZipDeflate` in `fflate` package, it says:
// "Streaming DEFLATE compression for ZIP archives. Prefer using AsyncZipDeflate for better performance"
//
import { Zip } from 'fflate'
// import { ZipDeflate, AsyncZipDeflate } from 'fflate'

import zlib from 'node:zlib'
import { Buffer } from 'node:buffer'
import { Readable, PassThrough } from 'node:stream'

// Native `zlib` is faster than `ZipDeflate` or `AsyncZipDeflate`.
const USE_NATIVE_ZLIB = true

// `fflate` author states that using `AsyncZipDeflate` instead of just `ZipDeflate`
// results in better performance because this way multiple files are compressed
// in-parallel rather than in-sequence. In other words, multiple CPU cores get utilized.
//
// But using this feature causes "DataCloneError: Cannot transfer object of unsupported type"
// error in Node.js when passing a `Buffer` instance to `AsyncZipDeflate`'s `.push()` method:
// https://github.com/101arrowz/fflate/issues/278
//
// A workaround is to always convert a Node.js `Buffer` instance to a "non-shared buffer"
// before passing it to `AsyncZipDeflate`'s `.push()` method.
//
const USE_ASYNC_FFLATE_COMPRESSOR = true

/**
 * Creates a `*.zip` file from a map of files in a "streaming" fashion.
 * @param  {Record<string,Uint8Array|Stream.Readable>} files
 * @return {Stream} Returns a readable stream with the `.zip` archive data.
 */
export default function zipToStream(files) {
	// `stream` is a readable output stream with the `.zip` archive data.
	const stream = new PassThrough()

	let errored = false

	const onError = (error) => {
		if (!errored) {
			errored = true
			// "To emit and properly handle errors in a Node.js `PassThrough` stream,
			//  you must explicitly call `stream.destroy(error)` instead of just invoking
			//  `.emit('error')`. Using `.destroy(error)` safely transitions the stream
			//  into an errored state, closes underlying resources, and guarantees that
			//  attached error handlers capture the failure."
			stream.destroy(error)
		}
	}

	// Starts writing `.zip` archive data into the `stream`.
	const start = (zip) => {
		// "Push" each file's data to `fflate`'s `Deflate` compressor.
		//
		// How `fflate`'s `Deflate` compression algorithm works:
		//
		// There's a 15-bit "lookback" buffer for detecting duplicates (also called "sliding window").
		// `2^15 = 32768`, so the "lookback" buffer is `32KB` in size, and this size is fixed.
		//
		// There's a buffer for storing the current chunk of data that is being compressed.
		// It's initial size is 16 bits, and `2^16 = 65536`, so the "chunk of data" buffer's
		// initial size is `64KB`.
		//
		// Both the "lookback" buffer and the "chunk of data" buffer are called "the buffer",
		// which is `96KB` in size. It is referenced by `this.b` variable.
		//
		// There's also a "state" object referenced by `this.s`.
		// In it, there's a `this.s.z` variables that points to the offset inside "the buffer"
		// where input data should be copied to (until it gets compressed).
		// Copying some amount of input data increments `this.s.z` accordingly,
		// until `this.s.z` overflows the size of "the buffer", at which point the data gets compressed
		// and "the buffer" gets reset.
		//
		// Whenever enough data has been pushed to fill the entire "chunk of data" buffer,
		// that chunk is compressed using "DEFLATE" compression, and the buffer gets reset
		// for the next chunk of data. The compression of a chunk could be done either
		// "synchronously" or "asynchronously", depending on whether `ZipDeflate` or `AsyncZipDeflate`
		// is being used.
		//
		// Sidenote: Whenever `fflate` gets pushed a chunk of data that is at least twice as big
		// as the current size of the "chunk of data" buffer, `fflate` simply decides to grow
		// the size of "the buffer" to the nearest multiple of `32KB` so that it almost fits
		// the size of the pushed chunk.

		const filePathsToAdd = Object.keys(files)

		const writeNextFile = () => {
			if (filePathsToAdd.length === 0) {
				// Finalize the `.zip` archive:
				// no more files will be added to it.
				zip.end()
				return
			}

			const filePath = filePathsToAdd.shift()
			const file = files[filePath]

			// Create a compressor for this file.
			const fileCompressor = USE_NATIVE_ZLIB
				? new NativeZlibDeflate(filePath)
				: (
					USE_ASYNC_FFLATE_COMPRESSOR
						? new AsyncZipDeflate(filePath)
						: new ZipDeflate(filePath)
				)

			// When multiple file compressors are `.add()`-ed,
			// it will start compressing the files in parallel,
			// but it will only write the to the `.zip` archive sequentially:
			//
			// * Parallel Compression (through Web Workers): Each `AsyncZipDeflate` instance
			//   spawns its own internal worker thread. When you call `.push()` simultaneously
			//   across multiple instances, all of them compress their incoming chunks concurrently
			//   across separate threads.
			//
			// * Sequential Writing (ZIP Format Constraint): Because a valid `.zip` archive requires
			//   each file's local header, compressed data, and data descriptor to be contiguous,
			//   the `Zip` instance cannot interleave chunks from different files.
			//
			// * Internal Buffering: `Zip` processes files strictly in the order they were passed to `zip.add()`.
			//   * Only the currently active file emits compressed chunks directly to `zip.ondata()`
			//     as its worker finishes them.
			//   * Any subsequent files that finish compressing early have their compressed output chunks
			//     buffered in memory by the `Zip` instance.
			//   * Once the active file receives its final chunk (final = true) and writes its footer,
			//     `Zip` immediately flushes the buffered chunks for the next file in the queue
			//     and switches active streaming to that file.
			//
			// This is why here it only adds one file compressor at a time — to avoid needless buffering in memory.
			//
			zip.add(fileCompressor)

			// Start pushing file data to the compressor.
			if (file instanceof Uint8Array) {
				fileCompressor.push(convertBufferToNonSharedUint8Array(file), true)
				writeNextFile()
			} else if (file instanceof Readable) {
				file.on('data', (chunk) => {
					fileCompressor.push(chunk, false)
				})
				file.on('end', () => {
					fileCompressor.push(new Uint8Array(0), true)
					writeNextFile()
				})
				file.on('error', (error) => {
					fileCompressor.ondata(error, null, false)
				})
			} else {
				throw new Error(`File "${filePath}" data not supported: ${file}`)
			}
		}

		// Start with the first file, if any.
		writeNextFile()
	}

	const zipperCallback = (error, dataChunk, isEndOfArchive) => {
		if (errored) {
			return
		}
		if (error) {
			onError(error)
			return
		}
		if (isEndOfArchive) {
			stream.end(dataChunk)
		} else {
			stream.write(dataChunk)
		}
	}

	// Create a `Zip` class instance.
	const zip = new Zip(zipperCallback)

	// Start writing `.zip` archive into the `stream`.
	start(zip)

	// Return a readable stream.
	return stream
}

// // Reads a `Stream` into a `Uint8Array`.
// // Copy-pasted from `source/export/convertFileContentToUint8ArrayNode.js`.
// function streamToUint8Array(stream) {
// 	return new Promise((resolve, reject) => {
// 		const chunks = []
// 		stream.on('data', (chunk) => {
// 			chunks.push(chunk)
// 		})
// 		stream.on('end', () => {
// 			// `Buffer` is a subclass of `Uint8Array`
// 			resolve(Buffer.concat(chunks))
// 		})
// 		stream.on('error', reject)
// 	})
// }

// An implemenation of a `DEFLATE` compressor for `fflate`'s `Zip` class
// that uses Node.js's "native" module `zlib`.
//
// It implements `fflate`'s encoder interface: `Zip` constructs one encoder
// per each entry, sets `ondata(error, chunk, isLastChunk)` callback on it, and feeds it
// the entry's compressed bytes by calling `push(chunk, isLastChunk)` method.
//
class NativeZlibDeflate {
	constructor(filePath) {
		this.filename = filePath
		this.deflate = zlib.createDeflateRaw()
		// `this.ondata` function is set by the `add()` method of the `Zip` class:
		// `file.ondata = (err, dat, final) => { ... }`
		this.deflate.on('data', (chunk) => this.ondata(null, chunk, false))
		this.deflate.on('end', () => this.ondata(null, new Uint8Array(0), true))
		this.deflate.on('error', (error) => this.ondata(error, null, false))
	}

	push(chunk, isLastChunk) {
		this.deflate.write(Buffer.from(chunk))
		if (isLastChunk) {
			this.deflate.end()
		}
	}

	terminate() {
		this.deflate.destroy()
	}
}

// `fflate` requires a compressor implementation to disclose the actual
// compression algorithm that it uses to compress the data.
// In this case, it's set to `8` which means "DEFLATE",
// because it compresses data using the "DEFLATE" algorithm.
NativeZlibDeflate.compression = 8

function convertBufferToNonSharedUint8Array(buffer) {
	// If the `buffer` uses the entire `buffer.buffer` for data, then it means
	// that it has reached the "≥ 4 KB" threshold in Node.js for it to be "non-shared".
	// Convert it to a `Uint8Array` without copying any bytes.
	if (buffer.byteOffset === 0 && buffer.byteLength === buffer.buffer.byteLength) {
		return new Uint8Array(buffer.buffer)
	}

	// Otherwise, the `buffer` uses a "shared buffer" to store the data.
	// Convert it to a standalone `Uint8Array` by copying the bytes to a new (non-shared) memory region.
	return new Uint8Array(buffer)
}