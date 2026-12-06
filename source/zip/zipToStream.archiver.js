import ZipArchive from 'archiver-node/zip'

import { Buffer } from 'node:buffer'
import { Readable } from 'node:stream'

/**
 * Creates a `*.zip` file from a map of files in a "streaming" fashion.
 * @param  {Record<string,Uint8Array|Stream.Readable>} files
 * @return {Stream} Returns a readable stream with the `.zip` archive data.
 */
export default function zipToStream(files) {
	const archive = new ZipArchive()
	for (const key of Object.keys(files)) {
		// If the file data is a stream,
		// it will be read and compressed in a "streaming" fashion.
		//
		// If multiple streams are added, they will be processed in order:
		// next stream will not start being read until the previous stream has ended.
		//
		// This kind of API is convenient: one could simply `.add()` multiple streams
		// without having to manually orchestrate the sequential reading of their data.
		//
		archive.add(getFileData(files[key], key), key)
	}
  return archive.write()
}

function getFileData(file, filePath) {
	if (file instanceof Readable) {
		return file
	}
	if (file instanceof Uint8Array) {
		return Buffer.from(file)
	}
	throw new Error(`File "${filePath}" data not supported: ${file}`)
}