import type { Feature } from '../Feature.d.js'

type PrintedPageHeaderFooterSection = string;

export interface PrintedPageHeaderFooter {
	/**
	 * Text in the left section.
	 * @example "DOC-001"
	 **/
	left?: PrintedPageHeaderFooterSection;

	/**
	 * Text in the center section.
	 * @example "Budget"
	 **/
	center?: PrintedPageHeaderFooterSection;

	/**
	 * Text in the right section.
	 * @example "Page &P of &N"
	 **/
	right?: PrintedPageHeaderFooterSection;
}

export interface PrintedPageHeaderFooterParameters {
	/**
	 * Text printed at the top of every page.
	 * A section's text may contain the header and footer codes of the file format,
	 * such as `&P` (page number), `&N` (number of pages), `&D` (date), `&A` (sheet name).
	 * A literal ampersand must be written as `&&`.
	 * Each header string is limited to 255 characters, section codes included.
	 **/
	printedPageHeader?: PrintedPageHeaderFooter;

	/**
	 * Text printed at the bottom of every page.
	 * Follows the same rules as `printHeader`.
	 **/
	printedPageFooter?: PrintedPageHeaderFooter;
}

/**
 * Writes `printHeader` and `printFooter` sheet options.
 * Pass it in `features` option: `{ features: [PrintedPageHeaderFooter] }`.
 **/
export const printedPageHeaderFooter: Feature<any>;