import generateWorkbookXml from './files/workbook.xml.js'
import generateWorkbookXmlRels from './files/workbook.xml.rels.js'
import generateRelsXml from './files/rels.js'
import generateContentTypesXml, { getDrawingContentTypeXml } from './files/[Content_Types].xml.js'
import generateDrawingXml, { DRAWING_XML_START, DRAWING_XML_END } from './files/drawing.xml.js'
import generateDrawingXmlRels from './files/drawing.xml.rels.js'
import generateSheetXml from './files/sheet.xml/sheet.xml.js'
import generateSheetXmlRels from './files/sheet.xml.rels.js'
import generateSharedStringsXml from './files/sharedStrings.xml.js'
import generateStylesXml from './files/styles.xml.js'

import getArguments from '../export/getArguments.js'

import getFeatures from './getFeatures.js'
import initializeSheets from './initializeSheets.js'
import mapObjectsToDataRows from '../mapObjectsToDataRows/mapObjectsToDataRows.js'

import getWrittenFiles from './helpers/features/getWrittenFiles.js'
import isObject from './helpers/isObject.js'

/**
 * Creates the contents of the files that the `*.xlsx` file (archive) will consist of.
 * @param {SheetData|Object[]|Sheet[]} arg1 — The first argument of the `writeExcelFile()` function call.
 * @param {object} arg2 — The second argument of the `writeExcelFile()` function call. For example, if `arg1` is `SheetData` then `arg2` is `SheetOptions` and `arg3` is `Options`. Or, if `arg1` is `Sheet[]` then `arg2` is `Options`.
 * @param {object} [arg3] — The third argument of the `writeExcelFile()` function call. For example, if `arg1` is `SheetData` then `arg2` is `SheetOptions` and `arg3` is `Options`. Or, if `arg1` is `Sheet[]` then `arg2` is `Options`.
 * @return {Record<string,string|Blob>} A map of files that exist inside an `.xlsx` file.
 */
export default function generateXlsxFileContents(arg1, arg2, arg3) {
  const { sheets: sheetsDataAndOptions, options } = getArguments(arg1, arg2, arg3)

  const sheetsData = sheetsDataAndOptions.map(sheet => sheet.data)
  let sheetsOptions = sheetsDataAndOptions.map(sheet => sheet.options)

  sheetsOptions = setSheetNames(sheetsOptions)

  // Here's a small hack for `conditionalFormatting` feature support.
  // `.xlsx` format is weird and has many quirks.
  // One of those quirks is each conditional formatting rule has to be assigned a globally-unique ID.
  // That itself wouldn't be an issue if that globally-unique ID could be any string,
  // but `.xlsx` format specification complicates things by demanding it to be
  // a zero-based integer index (0, 1, 2, ...) referencing a specific `<dxf>` element in "styles.xml" file.
  // So a conditional formatting rule ID can't be just "sheet1-rule2", it has to be specifically
  // an index of this rule in the list of all rules for all sheets in a given `.xlsx` file.
  // Because a sheet-specific file tranform function doesn't have access to other sheets' options,
  // here it manually sets the global indexes of all conditional formatting rules,
  // and it has to do so without mutating any input arguments.
  sheetsOptions = generateUniqueStyleIdsForConditionalFormattingRules(sheetsOptions)

  // Set `rowCount` where it can in `sheetOptions`.
  // That `rowCount` will be used by `autoFilter` feature.
  sheetsOptions = setRowCounts(sheetsOptions, sheetsData)

  const features = getFeatures(options.features)

  const files = {}

  const readFile = (path) => files[path]
  // const fileExists = (path) => Boolean(files[path])

  const writeFiles = (filesToWrite) => {
    for (const path of Object.keys(filesToWrite)) {
      validateFilePath(path)
      validateFileContent(path, filesToWrite[path])
      files[path] = filesToWrite[path]
    }
  }

  const {
    sheets,
    getSharedStrings,
    getCellStyles
  } = initializeSheets(sheetsData, sheetsOptions, options)

  files['[Content_Types].xml'] = generateContentTypesXml(
    sheets.map(_ => _.sheetId),
    features,
    sheetsOptions
  )

  files['_rels/.rels'] = generateRelsXml(
    features,
    sheetsOptions
  )

  files['xl/_rels/workbook.xml.rels'] = generateWorkbookXmlRels(
    sheets.map(_ => _.sheetId),
    features,
    sheetsOptions
  )

  files['xl/workbook.xml'] = generateWorkbookXml(
    sheets.map(({ sheetId, sheetName }) => ({ sheetId, sheetName })),
    features,
    sheetsOptions
  )

  let sheetIndex = 0
  for (const { sheetId, sheetXmlParameters } of sheets) {
    const sheetOptions = sheetsOptions[sheetIndex]

    // Generate "xl/drawings/drawing${sheetId}.xml" file.
    const drawingXml = generateDrawingXml(
      sheetIndex,
      sheetId,
      sheetOptions,
      features
    )

    // See if the `drawing{id}.xml` file is even used or not.
    // If not then it shouldn't be included.
    const drawingIsEmpty = drawingXml === DRAWING_XML_START + DRAWING_XML_END

    // Don't include unused `drawing{id}.xml` file.
    if (drawingIsEmpty) {
      // `drawing{id}.xml` file won't be included.
      // Exclude `drawing{id}.xml` file from `[Content_Types].xml`.
      removeSubstringFromTextFile(files, '[Content_Types].xml', getDrawingContentTypeXml(sheetId))
    } else {
      // Add `drawing{id}.xml` file.
      files[`xl/drawings/drawing${sheetId}.xml`] = drawingXml

      // Add `drawing{id}.xml.rels` file.
      files[`xl/drawings/_rels/drawing${sheetId}.xml.rels`] = generateDrawingXmlRels(
        sheetIndex,
        sheetId,
        sheetOptions,
        features
      )
    }

    // Add `sheet{id}.xml` file.
    files[`xl/worksheets/sheet${sheetId}.xml`] = generateSheetXml(sheetXmlParameters, drawingIsEmpty, features)

    // Add `sheet{id}.xml.rels` file.
    files[`xl/worksheets/_rels/sheet${sheetId}.xml.rels`] = generateSheetXmlRels(
      sheetIndex,
      sheetId,
      sheetOptions,
      drawingIsEmpty,
      features
    )

    sheetIndex++
  }

  writeFiles(getWrittenFiles(features, sheetsOptions, { read: readFile }))

  // After sheets' XML was generated, it can generate "styles.xml" and "sharedStrings.xml".
  files['xl/styles.xml'] = generateStylesXml(getCellStyles(), sheetsOptions, features)
  files['xl/sharedStrings.xml'] = generateSharedStringsXml(getSharedStrings())

  return files
}

function removeSubstringFromTextFile(files, key, substring) {
  // Commented out this validation code in order to slightly reduce the bundle size.
  // if (!files[key]) {
  //   throw new Error(`File not found: ${key}`)
  // }
  // if (files[key].indexOf(substring) < 0) {
  //   throw new Error(`Substring "${substring}" not found in "${key}"`)
  // }
  files[key] = files[key].replace(substring, '')
}

function validateFilePath(path) {
  if (path[0] === '/') {
    throw new Error(`File path must not start with a slash (/)`)
  }
}

function validateFileContent(path, content) {
  if (!content) {
    throw new Error(`File \`content\` not specified: ${path}`)
  }
}

// Sets a sheet name for each sheet.
function setSheetNames(sheetsOptions) {
  return sheetsOptions.map((sheetOptions, sheetIndex) => ({
    ...sheetOptions,
    sheet: sheetOptions.sheet || `Sheet${sheetIndex + 1}`
  }))
}

// Sets a `dxfId: number` property on each conditional formatting rule.
// This property will later be used to create a unique `<dxf/>` element
// with a given ID, one per each conditional formatting rule that requires a style.
function generateUniqueStyleIdsForConditionalFormattingRules(sheetsOptions) {
  let spreadsheetWideIndexOfStyleElement = 0
  return sheetsOptions.map((sheetOptions) => ({
    ...sheetOptions,
    conditionalFormatting: sheetOptions.conditionalFormatting &&
      sheetOptions.conditionalFormatting.map((conditionalFormattingRule) => ({
        ...conditionalFormattingRule,
        // `++` operator returns the value before the increment.
        dxfId: conditionalFormattingRule.style ? spreadsheetWideIndexOfStyleElement++ : -1
      }))
  }))
}

// Sets a `rowCount` property (where it can) on each `sheetOptions` object.
function setRowCounts(sheetsOptions, sheetsData) {
  return sheetsOptions.map((sheetOptions, sheetIndex) => ({
    ...sheetOptions,
    rowCount: sheetsData[sheetIndex].length
  }))
}