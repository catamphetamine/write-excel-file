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
		archive.add(getFileData(files[key]), key)
	}
  return archive.write()
}

function getFileData(file) {
	if (file instanceof Readable) {
		return file
	}
	if (file instanceof Uint8Array) {
		return Buffer.from(file)
	}
	throw new Error(`Unsupported file data: ${file}`)
}