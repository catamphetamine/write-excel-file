// The contents of this file is identical between the different exports:
// `/node`, `/browser`, etc.

import type { ReturnType } from './ReturnType.d.js'
import type { FileContent } from './FileContent.d.js'

import type { ImageType } from '../types/features/images.d.js'

import type { SheetWithDataRowsOrObjects } from '../types/Sheet.d.js'
import type { SheetOptions } from '../types/SheetOptions.d.js'
import type { SheetOptionsForObjects } from '../types/SheetOptionsForObjects.d.js'
import type { Row } from '../types/SheetData.d.js'
import type { Options } from '../types/Options.d.js'
import type { Column } from '../types/mapObjectsToDataRows.d.js'

export type { Sheet } from '../types/Sheet.d.js'
export type { SheetOptions } from '../types/SheetOptions.d.js'
export type { Value, Cell, CellObject, Row, SheetData } from '../types/SheetData.d.js'
export type { Options, Meta } from '../types/Options.d.js'
export type { Column } from '../types/mapObjectsToDataRows.d.js'
export type { Feature } from '../types/Feature.d.js'

export type { FileContent } from './FileContent.d.js'

export type Image = ImageType<FileContent>;

// Single sheet
declare function writeXlsxFile(
	sheetData: Row[],
	sheetOptions?: SheetOptions<FileContent>,
	options?: Options<FileContent>
): ReturnType;

// Single sheet (objects)
declare function writeXlsxFile<Object>(
	objects: Object[],
	sheetOptions: SheetOptionsForObjects<Object, FileContent>,
	options?: Options<FileContent>
): ReturnType;

// Multiple sheets
declare function writeXlsxFile(
	sheets: SheetWithDataRowsOrObjects<FileContent>[],
	options?: Options<FileContent>
): ReturnType;

export default writeXlsxFile;

/**
 * @deprecated `getSheetData()` export was renamed to `mapObjectsToDataRows()`
 */
export function getSheetData<Object>(objects: Object[], columns: Column<Object>[]): Row[];

export function mapObjectsToDataRows<Object>(objects: Object[], columns: Column<Object>[]): Row[];