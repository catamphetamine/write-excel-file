// `fflate`'s `Zip` class is used to output a `.zip` archive in a "streaming" fashion.
//
// For compression, it uses `ZipDeflate` class, which enables DEFLATE compression algorithm.
// In the comments to `ZipDeflate` in `fflate` package, it says:
// "Streaming DEFLATE compression for ZIP archives. Prefer using AsyncZipDeflate for better performance"
//
import { Zip, ZipDeflate, AsyncZipDeflate } from 'fflate'

import { Buffer } from 'node:buffer'
import { Readable, PassThrough } from 'node:stream'

// `fflate` author states that using `AsyncZipDeflate` instead of just `ZipDeflate`
// results in better performance because this way multiple files are compressed
// in-parallel rather than in-sequence. In other words, multiple CPU cores get utilized.
//
// But using this feature causes "DataCloneError: Cannot transfer object of unsupported type"
// error in Node.js
// https://github.com/101arrowz/fflate/issues/278
//
// Because of that, this flag is disabled.
//
const COMPRESS_FILES_IN_PARALLEL = false

/**
 * Creates a `*.zip` file from a map of files in a "streaming" fashion.
 * @param  {Record<string,Uint8Array|Stream.Readable>} files
 * @return {Stream} Returns a readable stream with the `.zip` archive data.
 */
export default function zipToStream(files) {
	// `stream` is a readable output stream with the `.zip` archive data.
	const stream = new PassThrough()

	// Tndividual file data sources that will be used by `fflate`'s `Zip` class instance.
	const fileDataSources = {}

	// `.zip` archive compression options.
	// By default, it uses `leveL: 8` of DEFLATE compression algorithm.
	const compressionOptions = undefined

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
		// `fflate`'s `Deflate` compression algorithm implementation
		// has a 15-bit "lookbehind" buffer for duplicates lookup (also called "sliding window"),
		// which means a maximum "offset left" value of `32768` ("32KB").
		//
		// `fflate`'s `Deflate` compression algorithm implementation
		// starts with 16-bit "lookahead" buffer for the actual data chunk being compressed,
		// which means an initial "data buffer size" value of `65536` ("64KB").
		// Whenever enough data has been pushed to fill an entire "data buffer size",
		// the data in the data buffer gets compressed and the buffer is reset for new data.
		//
		// Does the "data buffer size" affect performance in any way?
		// Because web browser javascript engines or Node.js are single-threaded,
		// it does: a smaller-size buffer is less likely to render the application
		// or the server unresponsive. And while for web applications using `fflate`
		// the "freezing" issue is worked around by the use of "web workers",
		// for a Node.js server it's still preferable to keep the "data buffer size"
		// small enough in order to not make other clients wait in line.
		//
		// The default chunk size in Node.js's "native" `zlib` module is "16KB".
		// The default compression level in Node.js's "native" `zlib` module is `6`.
		//
		// Whenever `fflate`'s `Deflate` class is pushed a chunk of data that big
		// that it overflows the "data buffer size" twice, `fflate`'s `Deflate` class adapts
		// by increasing the "data buffer size" in order to fit the data (this time and for any future data).
		//
		// So it seems that compared to Node.js's "native" implemenation, `fflate` uses
		// a 4x larger initial "data buffer size" to start with, and then uncontrollably
		// widens the size of the data buffer whenever the application pushes a chunk that's \
		// too big to swallow with the current buffer size setting.
		//
		// So I'm personally not a fan `fflate`'s approach to compression.
		// I think that it really should split incoming data in a maximum of "32KB" sized blocks
		// and only then compress those in a non-blocking fashion. But currently, it just accepts
		// whatever big of a chunk is thrown at it, and then compresses it in one go in a "blocking" manner,
		// which could result in potential degrading of performance in a Node.js "event loop" envirnoment.
		//
		return executePromisesSequentially(
			Object.keys(files).map((filePath) => {
				return getFileData(files[filePath]).then((fileData) => {
					// Compress the file "in one bite", i.e. "synchronously".
					fileDataSources[filePath].push(fileData, true)
				})
			})
		).then(() => {
			// Finalize the `.zip` archive:
			// no more files will be added to it.
			zip.end()
		})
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

	// Add the files to the archive.
	// Construct a file data source for each file.
	for (const filePath of Object.keys(files)) {
		const fileDataSource = COMPRESS_FILES_IN_PARALLEL
			? new AsyncZipDeflate(filePath, compressionOptions)
			: new ZipDeflate(filePath, compressionOptions)
		fileDataSources[filePath] = fileDataSource
		zip.add(fileDataSource)
	}

	// Start writing `.zip` archive data into the `stream`.
  start(zip)

	// Return a readable stream.
	return stream
}

// Copy-pasted from `source/export/convertFileContentToUint8ArrayNode.js`.
function streamToUint8Array(stream) {
	return new Promise((resolve, reject) => {
		const chunks = []
		stream.on('data', (chunk) => {
			chunks.push(chunk)
		})
		stream.on('end', () => {
			// `Buffer` is a subclass of `Uint8Array`
			resolve(Buffer.concat(chunks))
		})
		stream.on('error', reject)
	})
}

/**
 * Returns file data as a `Uint8Array`.
 * @param {(Readable|Uint8Array)} file
 * @returns Uint8Array
 */
function getFileData(file) {
	if (file instanceof Readable) {
		return streamToUint8Array(file)
	}
	if (file instanceof Uint8Array) {
		return Promise.resolve(file)
	}
	return Promise.reject(new Error(`Unsupported file data: ${file}`))
}

function executePromisesSequentially(promises) {
	return promises.reduce((prevPromise, promise) => prevPromise.then(promise), Promise.resolve())
}