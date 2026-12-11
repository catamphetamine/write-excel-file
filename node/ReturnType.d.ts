// `Readable` type becomes globally available after installing `@types/node`.
// https://stackoverflow.com/questions/49508610/type-for-nodejs-stream-stream-in-typescript
// Or does it?
// https://gitlab.com/catamphetamine/write-excel-file/-/issues/53#note_1245377052
import type { Readable, Writable } from 'node:stream'

export interface ReturnType {
	toArrayBuffer(): Promise<ArrayBuffer>;
	toBuffer(): Promise<Buffer>;
	toStream(): Promise<Readable>;
	toStream(writableStream: Writable): Promise<void>;
	toFile(filePath: string): Promise<void>;
}