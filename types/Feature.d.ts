import type { SheetOptions } from './SheetOptions.d.js'

// A "feature" can transform the content of any existing `.xml` file inside an `.xlsx` file.
// A "feature" can create new files (or overwrite existing ones) inside an `.xlsx` file.

// To transform the content of existing `.xml` files, create a `feature.files.transform` object
// with the keys that're paths to the `.xml` files that you'd like to transform.
//
// For example:
//
// const feature = {
//   files: {
//     transform: {
//       'xl/workbook.xml': <transform>
//     }
//   }
// }

// An `.xml` file transform looks like this:
//
interface XmlFileTransform<Options, Properties> {
	// Inserts XML markup inside the root element (at its end).
	insert?: (
		options: Options,
		properties: Properties
	) => string | undefined;

	// Transforms XML markup.
	transform?: (
		content: string,
		options: Options,
		properties: Properties
	) => string;

	// Transforms a given element's attributes.
	// Currently, it only supports the following files:
	// * 'xl/worksheets/sheet{id}.xml'
	// * 'xl/workbook.xml'
	transformElementAttributes?: (
		tagName: string,
		attributes: ElementAttributes,
		// `index` property is a "logical" index of the element inside its parent element.
		// It's not necessarily same as the actual index of the element inside the parent.
		//
		// For example, empty rows won't result in actual insertion of an `<r/>` element.
		// Yet, `transformElementAttributes()` function will be called for each row,
		// regardless of whether it's empty or not, with the `index` property being equal
		// to the row index.
		//
		// The `index` is only present where it makes sense, i.e. when iterating through children
		// having same tag name, such as iterating through `<r/>` elements inside `<sheetData/>`.
		//
		index: number | undefined,
		options: Options,
		properties: Properties
	) => ElementAttributes;

	// Transforms a given element's "inner XML".
	// Currently, it only supports the following files:
	// * 'xl/worksheets/sheet{id}.xml'
	// * 'xl/workbook.xml'
	transformElementContent?: (
		tagName: string,
		content: string | null,
		// `index` property is a "logical" index of the element inside its parent element.
		// It's not necessarily same as the actual index of the element inside the parent.
		//
		// For example, empty rows won't result in actual insertion of an `<r/>` element.
		// Yet, `transformElementAttributes()` function will be called for each row,
		// regardless of whether it's empty or not, with the `index` property being equal
		// to the row index.
		//
		// The `index` is only present where it makes sense, i.e. when iterating through children
		// having same tag name, such as iterating through `<r/>` elements inside `<sheetData/>`.
		//
		index: number | undefined,
		options: Options,
		properties: Properties
	) => string | null;
}

// An `.xml` file could be transformed on a per-element basis
// by transforming the attributes of each element as JSON properties.
type ElementAttributes = Record<string, string | number>

interface GeneralXmlFileTransformProperties {}

interface SheetSpecificXmlFileTransformProperties {
	// `sheetIndex` could be used in file names when creating new files.
	sheetIndex: number;
	// `sheetId` could be used in file names when creating new files.
	sheetId: string;
}

interface GeneralXmlFileTransform<FileContent> extends XmlFileTransform<
	SheetOptions<FileContent>[],
	GeneralXmlFileTransformProperties
> {}

interface SheetSpecificXmlFileTransform<FileContent> extends XmlFileTransform<
	SheetOptions<FileContent>,
	SheetSpecificXmlFileTransformProperties
> {}

// To create new files (or overwrite existing ones), create a `feature.files.write` object.
//
// For example:
//
// const feature = {
//   files: {
//     write: {
//       files: (sheetsOptions, { read }) => {
//         return {
//           'path/to/file.ext': <file-content>
//         }
//       }
//     }
//   }
// }

// `feature.files.write` object has this shape:
//
interface FeatureWriteFiles<FileContent> {
	// Writes new files or overwrites existing ones.
	files?: (
		sheetsOptions: SheetOptions<FileContent>[],
		properties: FeatureWriteFilesProperties<FileContent>
	) => Record<string, ReadableFileContent<FileContent>> | undefined;
}

// The `feature.files.write.files()` function receives the following properties:
interface FeatureWriteFilesProperties<FileContent> {
	// Reads a file from a certain path inside the `.xlsx` file.
	read(path: string): ReadableFileContent<FileContent> | undefined;
}

// The `read()` function (available in the properties) returns a result of this type:
type ReadableFileContent<FileContent> = FileContent | string;

// Finally, the `feature` type itself:
export interface Feature<FileContent> {
	files?: {
		transform?: {
			'[Content_Types].xml'?: GeneralXmlFileTransform<FileContent>,
			'_rels/.rels'?: GeneralXmlFileTransform<FileContent>,
			'xl/styles.xml'?: GeneralXmlFileTransform<FileContent>,
			'xl/workbook.xml'?: GeneralXmlFileTransform<FileContent>,
			'xl/_rels/workbook.xml.rels'?: GeneralXmlFileTransform<FileContent>,
			'xl/worksheets/sheet{id}.xml'?: SheetSpecificXmlFileTransform<FileContent>,
			'xl/worksheets/_rels/sheet{id}.xml.rels'?: SheetSpecificXmlFileTransform<FileContent>,
			'xl/drawings/drawing{id}.xml'?: SheetSpecificXmlFileTransform<FileContent>,
			'xl/drawings/_rels/drawing{id}.xml.rels'?: SheetSpecificXmlFileTransform<FileContent>
		},
		write?: FeatureWriteFiles<FileContent>
	};
}