import type { ConditionalFormattingParameters } from './features/conditionalFormatting.d.js'
import type { ImagesParameters } from './features/images.d.js'
import type { StickyRowsOrColumnsParameters } from './features/stickyRowsOrColumns.d.js'
import type { AutoFilterParameters } from './features/autoFilter.d.js'
import type { PrintedPageHeaderFooterParameters } from './features/printedPageHeaderFooter.d.js'

type Orientation = 'landscape';

export interface SheetOptionsColumn {
	width?: number;
}

export interface SheetOptions<FileContent> extends AutoFilterParameters, PrintedPageHeaderFooterParameters, StickyRowsOrColumnsParameters, ConditionalFormattingParameters, ImagesParameters<FileContent> {
	sheet?: string;
	orientation?: Orientation;
	showGridLines?: boolean;
	rightToLeft?: boolean;
	zoomScale?: number;
	dateFormat?: string;
	columns?: SheetOptionsColumn[];
}
