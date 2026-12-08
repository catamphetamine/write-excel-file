// import getAdditionalContent from '../helpers/features/getAdditionalContent.js'
// import transformContent from '../helpers/features/transformContent.js'
// import getElementXml from '../helpers/features/getElementXml.js'

import sanitizeTextContent from '../../xml/sanitizeTextContent.js'
import sanitizeAttributeValue from '../../xml/sanitizeAttributeValue.js'

import getOpeningTagMarkup from '../../xml/getOpeningTagMarkup.js'
import getClosingTagMarkup from '../../xml/getClosingTagMarkup.js'

export default function createMetaFeature(documentProperties) {
	return {
		files: {
			transform: {
				'[Content_Types].xml': {
					insert: () => {
						const docsPropsCoreXml = generateDocPropsCoreXml(documentProperties)
						console.log('~~~~~~~~~~~~~~~~~~~~~', docsPropsCoreXml)
						if (docsPropsCoreXml) {
							// Add content type for `docProps/core.xml` file when it's present.
							return '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>'
						}
					}
				},

				'_rels/.rels': {
					insert: () => {
						const docsPropsCoreXml = generateDocPropsCoreXml(documentProperties)
						if (docsPropsCoreXml) {
							// Add a relationship with `docProps/core.xml` file when it's present.
							return '<Relationship Id="rId-docPropsCore-1" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>'
						}
					}
				}
			},

			write: {
				files: (sheetsOptions, { read }) => {
					return {
						'docProps/core.xml': generateDocPropsCoreXml(documentProperties)
					}
				}
			}
		}
	}
}

function generateDocPropsCoreXml(documentProperties) {
	const documentPropertiesElements = []

	// The order of document properties' elements doesn't matter.
	for (const key of Object.keys(documentProperties)) {
		const ns = DOCUMENT_PROPERTIES[key]
		const value = documentProperties[key]
		if (ns && value) {
			documentPropertiesElements.push(
				getOpeningTagMarkup(
					// Tag name, including the namespace.
					ns + ':' + key,
					// Attributes.
					//
					// * `dcterms="W3CDTF"` attribute is required on `dcterms:` elements.
					//
					// * Unrelated sidenote on potentially adding an `xml:lang` attribute:
					//   Per ECMA-376 Part 2, `xml:lang` is permitted on `dc:SimpleLiteral` elements
					//   (`title`, `subject`, `creator`, `description`, `identifier`, `language`)
					//   and `<cp:value>`, not directly on `<cp:keywords>` or other `cp:` elements.
					//
					ns === 'dcterms' ? { 'xsi:type': 'dcterms:W3CDTF' } : null
				) +
				// Value.
				(value instanceof Date
					? value.toISOString()
					: sanitizeTextContent(String(value))
				) +
				getClosingTagMarkup(
					// Tag name, including the namespace.
					ns + ':' + key
				)
			)
		}
	}

	if (documentPropertiesElements.length === 0) {
		return
	}

	let xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
		// The <cp:coreProperties> root element utilizes standard namespaces
		// including `cp`, `dc`, `dcterms`, `dcmitype`, and `xsi`.
		'<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">' +
			documentPropertiesElements.join('') +
			// // Apply any plugins that insert additional content to this XML.
			// getAdditionalContent(
			// 	'docProps/core.xml',
			// 	features,
			// 	sheetsOptions
			// ) +
		'</cp:coreProperties>'

	// // Apply any plugins that transform this XML.
	// xml = transformContent(
	// 	xml,
	// 	'docProps/core.xml',
	// 	features,
	// 	sheetsOptions
	// )

	return xml
}

const EMPTY_OBJECT = {}

// Sidenote on using document properties with Excel:
//
// When Excel saves a workbook, it typically only writes
// `dc:creator`, `cp:lastModifiedBy`, `dcterms:created`, and `dcterms:modified`
// (plus `dc:title`, `dc:subject`, `cp:keywords`, `dc:description`, `cp:category`,
// and `cp:contentStatus` when populated in Document Properties).
//
// Elements like `cp:version`, `cp:revision`, `dc:identifier`, and `dc:language`
// are valid OPC metadata but are ignored or overwritten by Excel on re-save.

const DOCUMENT_PROPERTIES = {
	// Metadata & Identification:

	// Document title.
	// Example: "2026 Budget Overview".
	title: 'dc',

	// Topic of the file.
	// Example: "Annual Budget".
	subject: 'dc',

	// Author.
	// Example: "Jane Doe".
	creator: 'dc',

	// Summary / comments.
	// Example: "Q4 2026 consolidated budget".
	description: 'dc',

	// Unambiguous reference ID.
	// Example: "urn:uuid:f81d4fae-7dec-11d0-a765-00a0c91e6bf6".
	identifier: 'dc',

	// (RFC 3066 / BCP 47 tag) Language.
	// Example: "en-US".
	language: 'dc',

	// Classification & Status:

	// File category.
	// Example: "Financial Reports".
	category: 'cp',

	// Status.
	// Example: "Draft", "Final".
	contentStatus: 'cp',

	// Delimited string.
	// Example: "finance, budget, 2026".
	//
	// `<cp:keywords>` can contain mixed text and
	// `<cp:value xml:lang="en-US">budget</cp:value>` child elements,
	// though Excel itself only reads and writes a single flat string.
	//
	keywords: 'cp',

	// Version.
	// Example: "1.2".
	version: 'cp',

	// Revision count/number.
	// Example: "4".
	revision: 'cp',

	// Tracking & Dates:

	// Created date timestamp.
	// Example: "2026-12-07T10:00:00Z". Can optionally include milliseconds.
	created: 'dcterms',

	// Modified date timestamp.
	// Example: "2026-12-07T10:00:00Z". Can optionally include milliseconds.
	modified: 'dcterms',

	// User who last saved the file.
	// Example: "John Smith".
	lastModifiedBy: 'cp',

	// Last printed timestamp.
	// Example: "2026-12-07T14:30:00Z". Can optionally include milliseconds.
	lastPrinted: 'cp'
}