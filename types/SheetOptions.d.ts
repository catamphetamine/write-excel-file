import type { ConditionalFormattingParameters } from './features/conditionalFormatting.d.js'
import type { ImagesParameters } from './features/images.d.js'
import type { StickyRowsOrColumnsParameters } from './features/stickyRowsOrColumns.d.js'
import type { AutoFilterParameters } from './features/autoFilter.d.js'

type Orientation = 'landscape';

export interface SheetOptionsColumn {
	width?: number;
}

// "AutoFilter" feature is still not finalized yet.
// export interface SheetOptions<FileContent> extends AutoFilterParameters, StickyRowsOrColumnsParameters, ConditionalFormattingParameters, ImagesParameters<FileContent> {
export interface SheetOptions<FileContent> extends StickyRowsOrColumnsParameters, ConditionalFormattingParameters, ImagesParameters<FileContent> {
	sheet?: string;
	orientation?: Orientation;
	showGridLines?: boolean;
	rightToLeft?: boolean;
	zoomScale?: number;
	dateFormat?: string;
	columns?: SheetOptionsColumn[];
}
