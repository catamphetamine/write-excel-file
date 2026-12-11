import type { Feature } from '../Feature.d.js'

export interface Meta {
	// Metadata & Identification:

	/**
	 * Document title.
	 * @example "2026 Budget Overview"
	 **/
	title?: string;

	/**
	 * Topic of the file.
	 * @example "Annual Budget"
	 **/
	subject?: string;

	/**
	 * Author.
	 * @example "Jane Doe"
	 **/
	creator?: string;

	/**
	 * Summary / comments.
	 * @example "Q4 2026 consolidated budget"
	 **/
	description?: string;

	/**
	 * Unambiguous reference ID.
	 * @example "urn:uuid:f81d4fae-7dec-11d0-a765-00a0c91e6bf6"
	 **/
	identifier?: string;

	/**
	 * (RFC 3066 / BCP 47 tag) Language.
	 * @example "en-US"
	 **/
	language?: string;

	// Classification & Status:

	/**
	 * File category.
	 * @example "Financial Reports"
	 **/
	category?: string;

	/**
	 * Status.
	 * @example "Final", "Draft"
	 **/
	contentStatus?: string;

	/**
	 * Delimited string.
	 * @example "finance, budget, 2026"
	 **/
	keywords?: string;

	/**
	 * Version.
	 * @example "1.2"
	 **/
	version?: string | number;

	/**
	 * Revision count/number.
	 * @example "4"
	 **/
	revision?: string | number;

	// Tracking & Dates:

	/**
	 * Created date timestamp.
	 * @example "2026-12-07T10:00:00.000Z"
	 **/
	created?: Date;

	/**
	 * Modified date timestamp.
	 * @example "2026-12-07T10:00:00.000Z"
	 **/
	modified?: Date;

	/**
	 * User who last saved the file.
	 * @example "John Smith"
	 **/
	lastModifiedBy?: string;

	/**
	 * Last printed date timestamp.
	 * @example "2026-12-07T10:00:00.000Z"
	 **/
	lastPrinted?: Date;
}

export function meta(meta: Meta): Feature<any>;