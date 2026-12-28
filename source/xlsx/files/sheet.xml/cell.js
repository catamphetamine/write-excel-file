import sanitizeTextContent from '../../../xml/sanitizeTextContent.js'
import escapeXString from '../../../xml/escapeXString.js'

import getCellAddress from '../../helpers/getCellAddress.js'
import convertDateToSerialNumber from '../../helpers/convertDateToSerialNumber.js'

export default function generateCell(
  tag,
  index,
  rowIndex,
  value,
  type,
  formula,
  cellStyleId,
  findOrCreateSharedString
) {
  // Empty cells could be skipped completely,
  // if they don't have a style applied to them,
  // like border or background color, or if they don't specify a formula,
  // in which case the `value` will be calculated at runtime by a spreadsheet viewer application.
  if (value === null) {
    if (!formula && cellStyleId === undefined) {
      return ''
    }
  }

  // Cell coordinates text is used in error messages.
  const getCellCoordinatesInfo = () => ` in row ${rowIndex + 1} colum ${index + 1}`

  // This function is used to throw an error when an invalid cell `type` is specified in sheet data.
  const throwInvalidCellTypeError = (type) => {
    throw new Error(`Invalid cell type${getCellCoordinatesInfo()}: ${type && type.name || type}`)
  }

  const cellAttributes = {
    // Cell address. Example: "A1", "B2", etc.
    r: getCellAddress(rowIndex, index)
  }

  // Available formatting style IDs (built-in in Excel):
  // https://xlsxwriter.readthedocs.io/format.html#format-set-num-format
  // `2` — 0.00
  // `3` —  #,##0
  if (cellStyleId !== undefined) {
    // From the attribute s="12" we know that the cell's formatting is stored at the 13th (zero-based index) <xf> within the <cellXfs>
    cellAttributes.s = String(cellStyleId)
  }

  if (value === null && !formula) {
    return tag('c', cellAttributes, null, index)
  }

  // Validate date format.
  if (type === Date && cellStyleId === undefined) {
    throw new Error(`No \`format\` for \`Date\`${getCellCoordinatesInfo()}. Perhaps set a global \`dateFormat\``)
  }

  // `value` can be `null` for a cell that has a `formula` but specifies no pre-computed `value`.
  const valueTextContent = value === null
    ? ''
    : getValueTextContent(type, value, formula, false, findOrCreateSharedString, getCellCoordinatesInfo, throwInvalidCellTypeError)

  // `<c t=.../>` attribute value.
  const typeAttribute = getTypeAttribute(type, formula, false, throwInvalidCellTypeError)

  // If the `t` attribute has no value, the default one assumed by a spreadsheet viewer application
  // is `"n"` (i.e. a number or a date).
  if (typeAttribute) {
    cellAttributes.t = typeAttribute
  }

  const [valueOpeningTags, valueClosingTags] = getOpeningAndClosingTags(type, false)

  // `value` can be `null` for a cell that has a `formula` but specifies no pre-computed `value`.
  let cellXml = value === null
    ? ''
    : valueOpeningTags + valueTextContent + valueClosingTags

  if (formula) {
    cellXml = '<f>' + sanitizeTextContent(escapeXString(formula)) + '</f>' + cellXml
  }

  return tag('c', cellAttributes, cellXml, index)
}

function getTypeAttribute(type, formula, useInlineStrings, throwInvalidCellTypeError) {
  // Available Excel cell types:
  // https://github.com/SheetJS/sheetjs/blob/19620da30be2a7d7b9801938a0b9b1fd3c4c4b00/docbits/52_datatype.md
  //
  // Some other document (seems to be old):
  // http://webapp.docx4java.org/OnlineDemo/ecma376/SpreadsheetML/ST_CellType.html
  //
  switch (type) {
    case String:
      // "inlineStr" means "inline string", "s" means "shared string",
      // "str" means either result of a string formula or just a string.
      return useInlineStrings ? 'inlineStr' : (formula ? 'str' : 's')

    case Number:
      // `n` is the default cell type (if no `t` has been specified).
      // return 'n'
      return

    case Date:
      // `n` is the default cell type (if no `t` has been specified).
      // return 'n'
      return

    case Boolean:
      return 'b'

    // `type: 'Formula'` is deprecated. Use `formula: string` property instead.
    case 'Formula':
      return

    default:
      throwInvalidCellTypeError(type)
  }
}

// XLSX specification sets a maximum cap on a text cell's value length.
const TEXT_CELL_VALUE_MAX_LENGTH = 32767

function getValueTextContent(type, value, formula, useInlineStrings, findOrCreateSharedString, getCellCoordinatesInfo, throwInvalidCellTypeError) {
  const throwInvalidCellValueTypeError = (expected) => {
    throw new Error(`Invalid cell value${getCellCoordinatesInfo()}: ${value}. Expected a ${expected}`)
  }

  // Available Excel cell types:
  // https://github.com/SheetJS/sheetjs/blob/19620da30be2a7d7b9801938a0b9b1fd3c4c4b00/docbits/52_datatype.md
  //
  // Some other document (seems to be old):
  // http://webapp.docx4java.org/OnlineDemo/ecma376/SpreadsheetML/ST_CellType.html
  //
  switch (type) {
    case String:
      if (typeof value === 'string') {
        if (value.length > TEXT_CELL_VALUE_MAX_LENGTH) {
          throw new Error(`Text too long${getCellCoordinatesInfo()}: ${value}`)
        }
        return useInlineStrings || formula ? sanitizeTextContent(escapeXString(value)) : findOrCreateSharedString(value)
      }
      throwInvalidCellValueTypeError('string')

    case Number:
      if (typeof value === 'number') {
        if (!isFinite(value)) {
          throwInvalidCellValueTypeError('finite number')
        }
        return String(value)
      }
      throwInvalidCellValueTypeError('number')

    case Date:
      if (value instanceof Date) {
        if (isNaN(value.getTime())) {
          throwInvalidCellValueTypeError('valid Date')
        }
        // "d" type doesn't seem to work.
        // return value.toISOString()
        return String(convertDateToSerialNumber(value))
      }
      throwInvalidCellValueTypeError('Date')

    case Boolean:
      if (typeof value === 'boolean') {
        return value ? '1' : '0'
      }
      throwInvalidCellValueTypeError('boolean')

    // `type: 'Formula'` is deprecated. Use `formula: string` property instead.
    case 'Formula':
      if (typeof value === 'string') {
        return sanitizeTextContent(escapeXString(value))
      }
      throwInvalidCellValueTypeError('string')

    default:
      throwInvalidCellTypeError(type)
  }
}

function getOpeningAndClosingTags(type, useInlineStrings) {
  switch (type) {
    case String:
      return useInlineStrings ? ['<is><t>', '</t></is>'] : ['<v>', '</v>']
    // `type: 'Formula'` is deprecated. Use `formula: string` property instead.
    case 'Formula':
      return ['<f>', '</f>']
    default:
      return ['<v>', '</v>']
  }
}