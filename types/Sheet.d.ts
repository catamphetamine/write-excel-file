import type { Row } from './SheetData.d.js'
import type { SheetOptions } from './SheetOptions.d.js'
import type { SheetOptionsForObjects } from './SheetOptionsForObjects.d.js'

// This is a legacy export.
// It only supports `data` being `Row[]`, and doesn't account for `data` being `Object[]`.
export interface Sheet<FileContent> extends SheetOptions<FileContent> {
	data: Row[];
}

// Theoretically, `Object` here doesn't have to be an "object" and could be any kind of value.
// It's just called "Object" for convenience and human-readability, because almost always, if not always, it's gonna be an "object".
interface SheetFromObjects<Object, FileContent> extends SheetOptionsForObjects<Object, FileContent> {
	objects: Object[];
}

export type SheetWithDataRowsOrObjects<FileContent> =
	| SheetWithDataRows<FileContent>
	| SheetFromObjects<any, FileContent>