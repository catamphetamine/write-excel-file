import type { Feature } from './Feature.d.js'

import type { Meta } from './features/meta.d.js'

export type { Meta } from './features/meta.d.js'

export interface Options<FileContent> {
	fontFamily?: string;
	fontSize?: number;
	meta?: Meta;
	features?: Feature<FileContent | string>[];
	worker?: boolean;
}