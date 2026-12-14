import type { Row } from './SheetData.d.js'
import type { SheetOptions } from './SheetOptions.d.js'
import type { SheetOptionsForObjects } from './SheetOptionsForObjects.d.js'

// A sheet that specifies `data` as a "2D Array".
interface SheetFromDataRows<FileContent> extends SheetOptions<FileContent> {
	data: Row[];
}

// A sheet that specifies `objects` and `columns`.
//
// Theoretically, `Object` here doesn't have to be an "object" and could be any kind of value.
// It's just called "Object" for convenience and human-readability, because almost always, if not always, it's gonna be an "object".
//
interface SheetFromObjects<Object, FileContent> extends SheetOptionsForObjects<Object, FileContent> {
	objects: Object[];
}

export type Sheet<FileContent> =
	| SheetFromDataRows<FileContent>
	| SheetFromObjects<any, FileContent>