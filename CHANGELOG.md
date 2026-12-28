4.1.24 / 27.12.2026
==================

* Merged a [fix](https://github.com/catamphetamine/write-excel-file/pull/32) by [Aryan Katiyar](https://github.com/Kelpy2004). It fixes the fallback behavior of `fillPatternColor`/`backgroundColor`.

* Merged a [fix](https://github.com/catamphetamine/write-excel-file/pull/34) by [Aryan Katiyar](https://github.com/Kelpy2004). It adds cell value validation such as the maximum text length, or finiteness of a number, or validity of a date.

* Merged a [fix](https://github.com/catamphetamine/write-excel-file/pull/35) by [Aryan Katiyar](https://github.com/Kelpy2004). It fixes handling of an empty list of conditional formatting rules.

* Merged a [fix](https://github.com/catamphetamine/write-excel-file/pull/33) by [Aryan Katiyar](https://github.com/Kelpy2004). It fixes handling of out-of-bounds `rowSpan`s.

4.1.23 / 22.12.2026
==================

* Fixed formulas. Now, instead of specifying them as `type: 'Formula'` and `value`, specify them as `type: ActualTypeOfResult`, `value: optionalPreComputedValue`, `formula: actualFormula`. See README for more details.

4.1.22 / 22.12.2026
==================

* Fixed an [issue](https://github.com/catamphetamine/write-excel-file/pull/30) when every attribute value or text content was escaped as if it was an `ST_Xstring`. Now only the actual `ST_Xstring`s are escaped.

* The `/utility` subpackage exports an additional function called `escapeXString()`. It should be used on any text content or attribute value that is an `ST_Xstring`.

4.1.21 / 19.12.2026
==================

* Merged a [fix](https://github.com/catamphetamine/write-excel-file/pull/29) by [Oba Yang](https://github.com/zzoraemon043). It fixes `Date` values when used in conditional formatting rules.

4.1.20 / 18.12.2026
==================

* Renamed `headerFooter` feature to `printedPageHeaderFooter`.
* Renamed `header` sheet option to `printedPageHeader`.
* Renamed `footer` sheet option to `printedPageFooter`.

4.1.19 / 18.12.2026
==================

* Merged a [feature](https://gitlab.com/catamphetamine/write-excel-file/-/merge_requests/11) by [Arthur Duarte](https://github.com/arthurduarte1). It adds "Header & Footer" feature.

4.1.18 / 17.12.2026
==================

* Updated `archiver-node` dependency to the latest version (`8` → `9`), which fixes `readdir-glob` dependency's security issue ([1](https://gitlab.com/catamphetamine/write-excel-file/-/work_items/123), [2](https://github.com/catamphetamine/write-excel-file/issues/27)).
  * Node.js version support stays at `>= 18` because `write-excel-file` doesn't really use the `readdir-glob` part of `archiver-node` package.

4.1.17 / 14.12.2026
==================

* Merged a [fix](https://github.com/catamphetamine/write-excel-file/pull/28) by [Oba Yang](https://github.com/zzoraemon043). It fixes unescaped quotes in conditional formatting value.

https://github.com/catamphetamine/write-excel-file/pull/28

4.1.14 / 14.12.2026
==================

* Fixed [TypeScript](https://gitlab.com/catamphetamine/write-excel-file/-/work_items/124).

4.1.13 / 11.12.2026
==================

* `getCellAddress()` "utility" function can now create "absolute" or "mixed" cell references.

* Merged [code](https://github.com/catamphetamine/write-excel-file/pull/19) by [Marco "Gatto" Boffo](https://github.com/scaccogatto). It adds "AutoFilter" feature.

4.1.12 / 10.12.2026
==================

* Fixed the exported name of the `meta` feature.

4.1.11 / 10.12.2026
==================

* Merged [code](https://github.com/catamphetamine/write-excel-file/pull/20) by [Marco "Gatto" Boffo](https://github.com/scaccogatto). It adds basic "Data Bars" to the conditional formatting feature.

4.1.10 / 09.12.2026
==================

* Renamed `MetaFeature` to `meta`.

* Merged a [fix](https://github.com/catamphetamine/write-excel-file/pull/26) by [Oba Yang](https://github.com/zzoraemon043). It fixes incorrect output of strings that have a format `_xHHHH_` where `H` is a hexademical character.

4.1.9 / 08.12.2026
==================

* Added [`MetaFeature`] that can be used to add [metadata](https://gitlab.com/catamphetamine/write-excel-file/-/work_items/116) such as author, title, subject, etc.

* Fixed an [issue](https://gitlab.com/catamphetamine/write-excel-file/-/work_items/122) when it would throw `RangeError: Maximum call stack size exceeded` when writing an empty sheet. The fix was suggested by [Sergey Yabloncev](https://gitlab.com/sergey.yabloncev).

* Merged a [fix](https://github.com/catamphetamine/write-excel-file/pull/25) by [Oba Yang](https://github.com/zzoraemon043). It fixes the conversion of javascript dates to Excel date timestamps.

4.1.8 / 07.12.2026
==================

* Merged a [fix](https://github.com/catamphetamine/write-excel-file/issues/24) by [coding-jj](https://github.com/coding-jj). It fixes "corrupt file" output when passing `stickyRowsCount`/`stickyColumnsCount` options since version `4.1.2` (starting from day before yesterday: Saturday, Sunday, half of Monday).

* Merged a [fix](https://github.com/catamphetamine/write-excel-file/pull/23) by [Oba Yang](https://github.com/zzoraemon043). It fixes handling of duplicate sheet names and sheet names that start or end with an apostrophe.

4.1.7 / 06.12.2026
==================

* Fixed Excel's built-in number format ID autodetection: ignore locale-specific formats.

4.1.6 / 06.12.2026
==================

* Starts custom format ID at `164` rather than `100`.
  * This is a more spec-compliant behavior.

* Uses Excel's built-in number format IDs for built-in format codes (e.g. `0.00%`, `#,##0`).
  * This way Excel will display a correct data type for a cell that specifies a `format` property that is identical to such of one of the built-in formats, resulting in better User Experience. As advised in the [feature suggestion](https://gitlab.com/catamphetamine/write-excel-file/-/work_items/121).

4.1.5 / 06.12.2026
==================

* When passing multiple sheets to `writeExcelFile()` function, previously each sheet must have had a `data` property, which must have been sheet data. Now it's possible to pass `objects` property instead of `data` property, along with the `columns` per-sheet option.

* Renamed `getSheetData()` export to `mapObjectsToDataRows()`. The old name still works but is deprecated.

* (TypeScript) Deprecated `SheetData` type. Use `Row[]` type instead because it sounds cleaner.

4.1.4 / 06.12.2026
==================

* Merged a [fix](https://github.com/catamphetamine/write-excel-file/pull/22) by [Oba Yang](https://github.com/zzoraemon043). It fixes incorrect filtering of "illegal" XML characters.

4.1.3 / 05.12.2026
==================

* Added `worker: true/false` option. It allows disabling workers in case there's an issue with them.

4.1.2 / 05.12.2026
==================

* (TypeScript) Fixed the `Value` type.

* Added `.toArrayBuffer()` method in `/universal` export.

* Added `/universal-single-thread` export. Same as `/universal` but doesn't use workers.

* Merged a fix suggested by [
Kjetil Klaussen](https://gitlab.com/kjetil.klaussen) in a [pull request](https://gitlab.com/catamphetamine/write-excel-file/-/merge_requests/10), and by [Marcus Nygren](https://gitlab.com/MarcusNygren95) in an [issue](https://gitlab.com/catamphetamine/write-excel-file/-/work_items/118). It fixes incorrect output in case when a cell contains text that is equal to a javascript object prototype's property name, such as `"toString"` or `"constructor"`.

* Merged a [fix](https://gitlab.com/catamphetamine/write-excel-file/-/merge_requests/9) by [Benjamin Menant](https://gitlab.com/_bmenant). It fixes the TypeScript of `/node` export's `.toStream()` method.

* Previously, when specifying `columns` array, each element of it had to specify a `cell()` function. Now it supports a slightly simpler syntax: instead of specifying a `cell()` function, one could specify a `value()` function and an optional `type` property. See the readme for more details.

* It now emits an optional `<dimension/>` element in `sheet{id}.xml` files. This element is purely performance-advisory and doesn't really have any observable side effects.

* Added `transformElementContent()` function in custom "feature" API.
  * Currently, it only supports the following files:
    * `xl/worksheets/sheet{id}.xml`
    * `xl/workbook.xml`

* Modified `insertElementMarkupAccordingToOrderOfSiblings()` "utility" function that can be used in custom "features".
  * It can now be called with a `fileName` argument, in which case the `orderOfSiblings` argument will be determined automatically (for the 3 supported files, and only for top-level tags). See the "Features" section of the README for more details.

4.1.0 / 07.06.2026
==================

* In `write-excel-file/node` export, replaced `archiver` dependency with `fflate`. In other words, in Node.js, `.xlsx` file internals zipping is now done by `fflate` package rather than `archiver` package.

* "Features" can now transform XML element attributes in the form of a JSON object. See the new `transformElementAttributes()` function.
  * Currently, it only supports the following files:
    * `xl/worksheets/sheet{id}.xml`
    * `xl/workbook.xml`

* The `/utility` subpackage now exports two additional functions:
  * `getCellAddress(rowIndex, columnIndex)` — Converts cell row and column indexes to an address like `A1`, `B2`, etc.
  * `convertDateToSerialNumber(date)` — Converts a `Date` to an XLSX ["serial number"](https://support.microsoft.com/en-us/office/date-systems-in-excel-e7fe7167-48a9-4b96-bb53-5612a800b487).

4.0.6 / 07.05.2026
==================

* Applied a fix suggested by [Didier Richard](https://gitlab.com/kisslog.fr) for a [bug](https://gitlab.com/catamphetamine/write-excel-file/-/work_items/114) when `findElementInsideElement()` utility function crashed if the element doesn't exist.

4.0.5 / 01.05.2026
==================

* Applied a fix suggested by [@stewartfeasby](https://github.com/stewartfeasby) for a [bug](https://github.com/catamphetamine/write-excel-file/issues/12) when using conditional formatting together with `span` or `rowSpan` property of a cell object resulted in a corrupt `.xlsx` file.

* Renamed `span` property of a cell object to `columnSpan`.
  * The old name still works but is deprecated.

* Added some new functions in `write-excel-file/utility` subpackage:
  * `getChildElements()`
  * `insertElementMarkupAccordingToOrderOfSiblings()`
  * `getOrderOfSiblings()`

* If you were using `escapeAttributeName()`, `escapeAttributeValue()` or `escapeTextContent()` functions from `write-excel-file/utility` subpackage:
  * `escapeAttributeName()`, `escapeAttributeValue()`, `escapeTextContent()` functions no longer remove "illegal characters" (i.e. prohibited ranges of UTF-8 characters — "control characters" or "surrogate blocks") because the names of these functions specifically say "escape", not "escape and remove illegal characters".
  * Those functions are now deprecated.
  * Use the new exported functions instead:
    * `sanitizeAttributeName()`
    * `sanitizeAttributeValue()`
    * `sanitizeTextContent()`
  * The new functions also remove any invalid characters such as `"="` in attribute name, etc, which the old functions didn't do.

* If you were using `findElements()` or `findElementsInsideElement()` functions from `write-excel-file/utility` subpackage:
  * Removed functions `findElements()` or `findElementsInsideElement()` because they seem to be of no use. Instead, use a combination of `findElement()` and `getChildElements()` functions.

4.0.0 / 22.04.2026
==================

* Changed the arguments of `writeExcelFile()` function.
  * The following options are now passed as part of a separate (third) argument: `fontFamily`, `fontSize`, `features`.

* Changed the arguments of `writeExcelFile()` function when writing a file with mulitiple sheets.
  * Old — two arguments:
    * `[data1, data2]`
    * `{ sheets: ['Sheet1', 'Sheet2'], columns: [columns1, columns2], ... }`
  * New — one argument:
    * `[`
      * `{ data: data1, sheet: 'Sheet1', columns: columns1, ... },`
      * `{ data: data2, sheet: 'Sheet2', columns: columns2, ... }`
    * `]`

* Changed the result of `writeExcelFile()` function.
  * Instead of receiving options such as `fileName` or `filePath` or `buffer: true`, etc, and then adjusting the return type based on those options, it now returns an object with several `async toXxx()` methods.
    * Old: `await writeExcelFile(data, { filePath: '/path/to/output-file.xlsx' })`
    * New: `await writeExcelFile(data).toFile('/path/to/output-file.xlsx')`

* If you were passing `span` property as part of a cell object:
  * Renamed `span` property of a cell object to `columnSpan`.
    * The old name still works but is deprecated.

* If you were using `schema` parameter:
  * Removed `schema` parameter from `writeExcelFile()` function.
    * Instead of `schema` parameter, either use a new `columns` parameter or a new function `getSheetData()`:
      * Using the new `columns` parameter (not same as `schema`):
        * Old: `await writeExcelFile(objects, { schema })`
        * New: `await writeExcelFile(objects, { columns })`
      * Using the new function `getSheetData()`:
        * Old: `await writeExcelFile(objects, { schema })`
        * New: `await writeExcelFile(getSheetData(objects, schema))`
  * In a `schema`, `column` property was renamed to `header`.
    * Old: `[{ column: 'First Name', value: (person) => person.firstName }]`
    * New: `[{ header: 'First Name', value: (person) => person.firstName }]`
  * In a `schema`, `header` property now represents a column header cell, so it can be not just a string but also an object with a `value` property and any optional cell style properties.
    * This means that the header style for each different column can be specified directly in a `schema` entry for that column.
  * In a `schema`, any cell properties such as `value`, `type`, `format`, `fontWeight`, etc were moved to a nested object called `cell`. Specifically, this `cell` property is a function of two arguments — `object` and `objectIndex` — which returns an object with the aforementioned cell properties. And the `value` property is no longer a "getter" function, it's a regular `value`.
  * Previously, it used to apply the default `width: 14` to `type: Date` columns. It no longer does that.
    * Specify the `width` of such columns manually in a `schema`.
  * Removed `getHeaderStyle` parameter from `writeExcelFile()` function.
    * Use the new `header` property on each column in a `schema` to set the style for that column's header cell.
  * Previously, it used to apply bold font to the header row by default. It no longer does that.
    * Use the new `header` property on each column in a `schema` to set the style for that column's header cell.
  * If you were using `getCellStyle()` option:
    * Removed `getCellStyle()` option. It was replaced by the new `cell()` property in a column definition in a `schema`.

* If you were using `features` parameter:
  * The `features` parameter was moved from the second argument to the third argument (in case of a file with a single sheet).
  * If you implemented `file.transform` property of a feature:
    * Changed the first argument of `files.transform.insert()` / `files.transform.transform()` — it's now an array with each separate sheet's options.
    * Changed the second argument of `files.transform.insert()` / `files.transform.transform()`:
      * Removed `multipleSheetsParameters` property because now all sheets' options are separate.
      * Removed `attributeValue()` and `textContent()` properties because they can be imported directly from `write-excel-file/utility` subpackage.
    * Removed `files.transform.parameters()` function. Any sheet options are now available to any feature.
  * If you implemented `files.write` property of a feature:
    * Changed the first argument of `files.write.files()` — it's now an array with each separate sheet's options.
    * Changed the second argument of `files.write.files()`:
      * Removed `multipleSheetsParameters` property because now all sheets' options are separate.
      * Removed `attributeValue()` and `textContent()` properties because they can be imported directly from `write-excel-file/utility` subpackage.
    * Removed `files.write.parameters()` function. Any sheet options are now available to any feature.

* If you were using TypeScript:
  * Renamed some TypeScript types:
    * `ColumnSchema<Object, ValueType>` → `Column<Object>`
    * `Schema` → `Column[]`
    * `ValueType` → `Value`

3.0.6 / 10.03.2026
==================

* Fixed a [bug](https://gitlab.com/catamphetamine/write-excel-file/-/issues/110) when on Windows a new sheet couldn't be created when opening the file in Excel with error message "This command cannot be used on multiple selections". On MacOS the error when attempting to copy spreadsheet data was: "This action won't work on multiple selections".

* Added a new subpackage `write-excel-file/utility` that exports some utility functions for use in custom "features".

3.0.0 / 23.02.2026
==================

* Refactored the code.
* (breaking change) The minimum required Node.js version is now >= 18.
* (breaking change) The default export has been removed in order to not confuse people.
* (breaking change) `/browser` export uses [Web Workers](https://developer.mozilla.org/docs/Web/API/Web_Workers_API/Using_web_workers) now to avoid blocking the main thread. I dunno if Internet Explorer is supported now.
* Added new exports: `/browser` and `/universal`.
  * `/universal` works both in a web browser and Node.js. Only outputs a [`Blob`](https://developer.mozilla.org/docs/Web/API/Blob).
  * `/browser` works in a web browser. It replaced what used to be the default export. It also replaces [`jszip`](https://www.npmjs.com/package/jszip) dependency with [`fflate`](https://www.npmjs.com/package/fflate) because they claim it to be fast and small. It also removes [`file-saver`](https://www.npmjs.com/package/file-saver) dependency replacing it with a simple function.
  * `/node` stayed the same but replaced [`archiver`](https://www.npmjs.com/package/archiver) with a fork called [`archiver-node`](https://npmjs.org/package/archiver-node) that fixes a few of issues in `archiver` package.
  <!-- * The default export stayed the same. It's basically same as `/browser` but still uses [`jszip`](https://www.npmjs.com/package/jszip) instead of [`fflate`](https://www.npmjs.com/package/fflate). -->
<!-- * Added `blob: true` option to `/node` subpackage. It outputs a [`Blob`](https://developer.mozilla.org/docs/Web/API/Blob). -->
* (breaking change) Renamed cell property `color` to `textColor`.
* (breaking change) Removed `headerStyle` parameter. Pass `getHeaderStyle()` parameter instead.
* (breaking change) `images[]` parameter no longer accepts string values (i.e. file paths). Instead, use `fs.createReadStream(filePath)` function to convert file paths to `Stream`s.
* Added a system of custom `features` which allows writing "plug-ins" for making custom changes in the resulting `.xlsx` file. To use it, pass a new `features: Feature[]` parameter. See readme for more details.
* Added "conditional formatting" feature. Pull request was [submitted](https://github.com/catamphetamine/write-excel-file/pull/10) by [Isaac Laquerre](https://github.com/IsaacLaquerre).
* Added `zoomScale` option. Pull request was [submitted](https://github.com/catamphetamine/write-excel-file/pull/10) by [Isaac Laquerre](https://github.com/IsaacLaquerre).
* Fixed a bug when all sheets' tabs were displayed as highlighted rather than just the initially-selected sheet's tab. This also avoids UI bugs such as certain buttons being disabled until one of the sheets' tabs is manually selected by the user. Pull request was [submitted](https://github.com/catamphetamine/write-excel-file/pull/10) by [Isaac Laquerre](https://github.com/IsaacLaquerre).

2.3.3 / 25.07.2025
==================

* Merged a [pull request](https://gitlab.com/catamphetamine/write-excel-file/-/merge_requests/6) by
[Daniel Bly](https://gitlab.com/dan672) that removes an incorrect `t="f"` attribute from `<c>`ells of type "Formula".

2.3.0 / 23.02.2025
==================

* Added `images` feature. The original [pull request](https://gitlab.com/catamphetamine/write-excel-file/-/merge_requests/5) was submitted by [@Monotoby](https://gitlab.com/Miniontoby).

2.0.11 / 16.01.2025
==================

* Added a `getCellStyle(object)` function in cases when using a `schema`. This allows setting different style for different rows when using a `schema`.

2.0.6 / 16.08.2024
==================

* Added [cell indentation](https://github.com/catamphetamine/write-excel-file/issues/4) parameter: `indent?: number`.

2.0.3 / 30.05.2024
==================

* Merged a [pull request](https://gitlab.com/catamphetamine/write-excel-file/-/merge_requests/2) by
[Waldir Denver](https://gitlab.com/wdenver2007) that adds `showGridLines: false` option.

2.0.0 / 06.05.2024
==================

* Updated `archiver` module to [remove Node.js warning](https://gitlab.com/catamphetamine/write-excel-file/-/issues/85). That drops support for Node.js =< 12.

1.4.28 / 17.01.2024
==================

* Merged a [pull request](https://github.com/catamphetamine/write-excel-file/pull/7) by @AlexisLeite that adds `textRotation` parameter.

1.4.0 / 18.05.2022
==================

* Migrated to [ES Modules](https://gitlab.com/catamphetamine/read-excel-file/-/issues/44) exports.

1.3.16 / 17.02.2022
==================

* Fixed [whitespace getting trimmed](https://gitlab.com/catamphetamine/write-excel-file/-/issues/19) in cell values.

1.3.10 / 16.12.2021
==================

* Added `orientation: "landscape"` parameter.

1.3.8 / 24.11.2021
==================

* Added `fontStyle: "italic"` parameter.

1.3.5 / 27.10.2021
==================

* Added `sheet` name parameter.

* Added cell value `type` autodetection (only when not using a `schema`).

* Used the [propositions](https://gitlab.com/catamphetamine/write-excel-file/-/issues/4) from `@Antal.Bukos` and `@logistiview_lhoward` to fix TypeScript "typings".

1.3.4 / 08.10.2021
==================

* Fixed `columns` parameter when passing a `sheets` parameter when writing multiple sheets.

* Added TypeScript definitions.

1.3.3 / 04.08.2021
==================

* [Fixed](https://gitlab.com/catamphetamine/write-excel-file/-/issues/1) escaping quotes.

1.3.0 / 01.08.2021
==================

* Added row height option.

* Added column `span` and `rowSpan` options.

* Added `borderColor` and `borderStyle` options. Also the options for top / left / bottom / right border.

1.2.0 / 30.07.2021
==================

* Added support for generating `*.xlsx` files with multiple sheets.

1.1.2 / 04.07.2021
==================

* Added a global `dateFormat` configuration parameter (when using a `schema`).

1.1.1 / 24.06.2021
==================

* Added `headerStyle` property (when using a `schema`).

1.1.0 / 23.06.2021
==================

* Added `color`, `backgroundColor`, `alignVertical` and `wrap` properties.

* Added `fontFamily` and `fontSize` parameters.

1.0.3 / 18.06.2021
==================

* Fixed opening the generated `*.xlsx` files in MS Office 2007 Excel.

* Added `align` attribute.

1.0.0 / 17.06.2021
==================

* Initial release