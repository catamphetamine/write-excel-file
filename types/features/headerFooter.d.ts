import type { Feature } from '../Feature.d.js'

type HeaderFooterSection = string;

export interface HeaderFooter {
	/**
	 * Text in the left section.
	 * @example "DOC-001"
	 **/
	left?: HeaderFooterSection;

	/**
	 * Text in the center section.
	 * @example "Budget"
	 **/
	center?: HeaderFooterSection;

	/**
	 * Text in the right section.
	 * @example "Page &P of &N"
	 **/
	right?: HeaderFooterSection;
}

export interface HeaderFooterParameters {
	/**
	 * Text printed at the top of every page.
	 * A section's text may contain the header and footer codes of the file format,
	 * such as `&P` (page number), `&N` (number of pages), `&D` (date), `&A` (sheet name).
	 * A literal ampersand must be written as `&&`.
	 * Each header string is limited to 255 characters, section codes included.
	 **/
	header?: HeaderFooter;

	/**
	 * Text printed at the bottom of every page.
	 * Follows the same rules as `printHeader`.
	 **/
	footer?: HeaderFooter;
}

/**
 * Writes `printHeader` and `printFooter` sheet options.
 * Pass it in `features` option: `{ features: [HeaderFooter] }`.
 **/
export const headerFooter: Feature<any>;