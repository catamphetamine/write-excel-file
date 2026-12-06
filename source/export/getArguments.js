import isColumnsForMapping from '../mapObjectsToDataRows/isColumnsForMapping.js'
import mapObjectsToDataRows from '../mapObjectsToDataRows/mapObjectsToDataRows.js'
import isObject from '../xlsx/helpers/isObject.js'

/**
 * @param {Row[]|Object[]|Sheet[]} arg1
 * @param {object} [arg2] — If `arg1` is `Row[]`, `arg2` is `SheetOptions` and `arg3` is `Options`. If `arg1` is `Sheet[]`, `arg2` is `Options`.
 * @param {object} [arg3] — If `arg1` is `Row[]`, `arg2` is `SheetOptions` and `arg3` is `Options`. If `arg1` is `Sheet[]`, `arg2` is `Options`.
 * @returns {object} An object of shape `{ sheets: { data, objects, options }, options }`
 */
export default function getArguments(arg1, arg2, arg3) {
  // If `arg1` is an array, it's either `Row[]` or `Sheet[]` or `Object[]` (+ `schema`).
  if (Array.isArray(arg1)) {
    // If `arg1` is `Row[]`.
    if (isDataRows(arg1)) {
      // A legacy way of passing multiple sheets.
      // Tell that this way of passing multiple sheets is no longer used.
      if (Array.isArray(arg1[0]) && arg1[0].length > 0 && Array.isArray(arg1[0][0])) {
        throw new Error('To write multiple sheets, pass an array of sheet objects')
      }
      return singleSheet(arg1, null, arg2, arg3)
    }

    // Otherwise, if `arg1` is `Sheet[]` or `Object[]`.
    if (isObject(arg1[0])) {
      // See if `arg1` is `Object[]`.
      if (isObject(arg2) && isColumnsForMapping(arg2.columns)) {
        // `arg1` is `Object[]`.
      	return singleSheet(null, arg1, arg2, arg3)
      }
      // `arg1` is `Sheet[]` then.
      return {
        sheets: arg1.map(({ data, objects, ...sheetOptions }, i) => {
          if (!data) {
            throw new Error(`No \`data\` for sheet #${i + 1}`)
          }
          // Legacy parameter `schema` is no longer used.
          if (sheetOptions.schema) {
            throw new Error('Rename `schema` parameter to `columns`')
          }
          return {
            data: objects ? mapObjectsToDataRows(objects, sheetOptions.columns) : data,
						// In case of `objects`, don't remove `columns` property from `sheetOptions`
						// because it's still required later to apply the column `width`.
            options: sheetOptions
          }
        }),
        options: arg2 || {}
      }
    }
  }

  throw new Error('Invalid argument') // Invalid first argument: must be an array
}

function isDataRows(array) {
  return array.length === 0 || Array.isArray(array[0])
}

function singleSheet(data, objects, sheetOptions, options) {
  return {
    sheets: [{
			data: objects ? mapObjectsToDataRows(objects, sheetOptions.columns) : data,
			// Don't remove `columns` property from `sheetOptions` because it's still
			// required later to apply the column `width`.
      options: sheetOptions || {}
    }],
    options: options || {}
  }
}