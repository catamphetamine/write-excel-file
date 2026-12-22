import escapeXmlSpecialCharacters from './escapeXmlSpecialCharacters.js'
import removeInvalidXmlCharacters from './removeInvalidXmlCharacters.js'

// In the ECMA-376 / ISO/IEC 29500-1 (`sml.xsd`) SpreadsheetML schema, `ST_Xstring` is used
// for over 150 attributes across almost every XML part in an .xlsx archive (as well as
// element text values like <t>, <v>, <f>, <oddHeader>, etc.).
//
// While very common, `ST_Xstring` is not used for each and every attribute value,
// so it shouldn't just escape any attribute value here as if it was an `ST_Xstring`.
// That's the reason why it doesn't escape using `_xHHHH_` sequences here automatically,
// and instead provides a separate exported function called `escapeXString()` to apply
// the `_xHHHH_` escaping selectively for the attribute values that require it,
// in order to not accidentally alter the text that should've been left unchanged.
// https://github.com/catamphetamine/write-excel-file/pull/30
//
// A List of .xlsx XML Parts with ST_Xstring Attributes
//
// 1. Workbook & Structure
//
// • xl/workbook.xml: <sheet name="...">, <definedName name="...">, <fileSharing userName="...">, <pivotCache>, <customWorkbookView name="...">, <smartTagType namespaceUri="..." name="...">, <webPublishObject title="...">
// • xl/styles.xml: <numFmt formatCode="...">, <font><name val="..."/></font>, <cellStyle name="...">, <tableStyle name="...">
// • xl/calcChain.xml: <c> attributes are references/ints, so no ST_Xstring attributes are used here.
//
// 2. Worksheets & Views
//
// • xl/worksheets/sheet*.xml (and xl/dialogsheets/sheet*.xml, xl/chartsheets/sheet*.xml):
// 	• <sheetView> / <customSheetView> (e.g., guid is ST_Guid, but <selection>, <pane>, etc. don't use ST_Xstring; however, <oleObject progId="...">, <control name="...">, <webPublishItem title="...">, <dataConsolidate>, <sortState>, <filter val="...">, <customFilter val="...">, <dataValidation errorTitle="..." promptTitle="..." error="..." prompt="...">, and <hyperlink display="..." tooltip="..."> do).
// 	• Note: Inline string cells (t="inlineStr") store their ST_Xstring in <is><t>...</t></is> element text, not attributes.
//
// 3. Tables, Filters & Validation
//
// • xl/tables/table*.xml: <table name="..." displayName="..." comment="...">, <tableColumn name="..." totalsRowLabel="..." dataCellStyle="..." headerRowCellStyle="..." totalsRowCellStyle="...">, <filter val="...">, <customFilter val="...">
// • xl/queryTables/queryTable*.xml: <queryTable name="...">, <queryTableField name="...">
// • xl/connections.xml: <connection name="..." description="..." odbcFile="..." odcFile="..." sourceFile="...">, <dbPr connection="..." command="...">, <olapPr connection="...">, <webPr url="..." post="...">, <textPr sourceFile="...">, <parameter name="..." prompt="..." value="...">
//
// 4. PivotTables & PivotCaches
//
// • xl/pivotTables/pivotTable*.xml: <pivotTableDefinition name="..." dataCaption="..." grandTotalCaption="..." grandTotalTitle="..." tag="..." rowHeaderCaption="..." colHeaderCaption="..." pageStyle="..." pivotTableStyle="..." vacatedStyle="..." missedCaption="..." errorCaption="...">, <pivotField name="..." caption="..." subtotalCaption="...">, <item n="...">, <dataField name="...">, <pageField name="..." cap="...">, <chartFormat>
// • xl/pivotCache/pivotCacheDefinition*.xml: <pivotCacheDefinition createdVersion="..." refreshedBy="...">, <cacheSource> (<worksheetSource name="..." sheet="..."/>, <consolidation>), <cacheField name="..." caption="..." formula="..." propertyName="...">, <s v="..."> (string items), <e v="..."> (error items), <sharedItems>, <groupItems>, <mp v="..."> (member properties)
// • xl/pivotCache/pivotCacheRecords*.xml: <s v="..."> (string record values), <e v="..."> (error record values)
//
// 5. Comments, Revision Logs & Metadata
//
// • xl/comments*.xml: <comment> attributes (ref, authorId) are not ST_Xstring (<author> is element text), except when legacy/extension attributes or <text> elements are parsed; strictly per sml.xsd, comments*.xml uses ST_Xstring in element text (<author>, <t>), not attributes.
// • xl/revisions/revisionHeaders.xml & xl/revisions/revisionLog*.xml: <header userName="...">, <rrc> / <rm> / <rcv> / <rdn name="..."> / <rcmt> (numerous ST_Xstring attributes tracking old/new sheet names, defined names, and user names).
// • xl/metadata.xml: <metadataType name="...">, <futureMetadata name="...">, <bk>, <rc> (primarily integer indices, except <metadataType name="..."> which is ST_Xstring).
// • xl/volTypes.xml (Volatile Dependencies): <volTopic><v>...</v><stp>...</stp></volTopic> (element text only; t attribute is an enum, r is cell ref, so no ST_Xstring attributes).
//
// 6. External Links & Custom XML Maps
//
// • xl/externalLinks/externalLink*.xml: <sheetName val="...">, <definedName name="...">, <cell> (<v> is element text)
// • xl/xmlMaps.xml: <Map Name="..." RootElement="..." SchemaID="...">, <Schema ID="..." Namespace="...">
// • xl/customProperty*.bin / .xml: Custom properties referenced by <customPr name="..."> inside sheet*.xml.

/**
 * Removes invalid characters and escapes "speciaL" characters in an XML attribute's value.
 * @param {string} attributeValue
 * @returns {string}
 */
export default function sanitizeAttributeValue(attributeValue) {
	if (typeof attributeValue !== 'string') {
		throw new TypeError('Argument must be a string')
	}

	// Remove characters that're "illegal" in XML 1.0.
	// Instead of removing "illegal" XML characters,
	// it could escape those using `_xHHHH_` encoding.
	// See `escapeString.js` file for more info.
	// It seems simpler to just remove "illegal" XML characters
	// rather than to escape them because those characters are invisible anyway.
	// Also, just removing such "illegal" characters is faster than attempting to escape strings:
	// the total time to generate an `.xlsx` file grows by 10% when using `escapeString()` function.
	attributeValue = removeInvalidXmlCharacters(attributeValue)

	// Escape "special" characters.
	return escapeXmlSpecialCharacters(attributeValue, { isAttributeValue: true })
}