[![npm version](https://img.shields.io/npm/v/write-excel-file.svg?style=flat-square)](https://www.npmjs.com/package/write-excel-file)
[![npm downloads](https://img.shields.io/npm/dm/write-excel-file.svg?style=flat-square)](https://www.npmjs.com/package/write-excel-file)

# write-excel-file

Write `.xlsx` files in a browser or Node.js

[Demo](https://catamphetamine.gitlab.io/write-excel-file/)

Also check out [`read-excel-file`](https://www.npmjs.com/package/read-excel-file) for reading `.xlsx` files.

<details>
<summary>Migrating from <code>2.x</code> to <code>3.x</code></summary>

######

* Renamed the default export `"write-excel-file"` to `"write-excel-file/browser"`, and it uses [Web Workers](https://developer.mozilla.org/docs/Web/API/Web_Workers_API/Using_web_workers) now.
  * Old: `import writeExcelFile from "write-excel-file"`
  * New: `import writeExcelFile from "write-excel-file/browser"`
* The minimum required Node.js version is 18.
* Renamed cell property `color` to `textColor`.
* Removed `headerStyle` parameter. Pass `getHeaderStyle()` parameter instead.
* `images[]` parameter no longer accepts string values (i.e. file paths). Instead, use `fs.createReadStream(filePath)` function to convert file paths to `Stream`s.
</details>

<details>
<summary>Migrating from <code>3.x</code> to <code>4.x</code></summary>

######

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
    * Instead of `schema` parameter, either use a new `columns` parameter, or a new function called `mapObjectsToDataRows()`:
      * Using the new `columns` parameter (not same as `schema`):
        * Old: `await writeExcelFile(objects, { schema })`
        * New: `await writeExcelFile(objects, { columns })`
      * Using the new function `mapObjectsToDataRows()`:
        * Old: `await writeExcelFile(objects, { schema })`
        * New: `await writeExcelFile(mapObjectsToDataRows(objects, schema))`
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
</details>

## Install

```js
npm install write-excel-file
```

<!-- Or include it on a web page [directly](#cdn) via a `<script/>` tag. -->

## Import

```js
import writeExcelFile from "write-excel-file/..."
```

The import `from` path depends on your environment:

<details>
<summary><code>"write-excel-file/browser"</code> — for browser</summary>

######

To create an `.xlsx` file and open a "Save as" dialog:

```js
await writeExcelFile(sheetData).toFile('file.xlsx')
```

To create an `.xlsx` file and return a [`Blob`](https://developer.mozilla.org/docs/Web/API/Blob):

```js
await writeExcelFile(sheetData).toBlob()
```

To create an `.xlsx` file and return an [`ArrayBuffer`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer):

```js
await writeExcelFile(sheetData).toArrayBuffer()
```
</details>

<details>
<summary><code>"write-excel-file/node"</code> — for Node.js</summary>

######

To create an `.xlsx` file and write it to a file:

```js
await writeExcelFile(sheetData).toFile('/path/to/output-file.xlsx')
```

To create an `.xlsx` file and return a [`Buffer`](https://nodejs.org/api/buffer.html):

```js
await writeExcelFile(sheetData).toBuffer()
```

<!--
Example 3: `filePath` parameter is not passed, but `blob: true` parameter is passed, so it returns a [`Blob`](https://developer.mozilla.org/docs/Web/API/Blob).

```js
const blob = await writeExcelFile(sheetData).toBlob()
```
-->

To create an `.xlsx` file and return a readable [`Stream`](https://nodejs.org/api/stream.html):

```js
await writeExcelFile(sheetData).toStream()
```

To create an `.xlsx` file and write it to a writable [`Stream`](https://nodejs.org/api/stream.html):

```js
await writeExcelFile(sheetData).toStream(outputStream)
```

To create an `.xlsx` file and return an [`ArrayBuffer`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer):

```js
await writeExcelFile(sheetData).toArrayBuffer()
```
</details>

<details>
<summary><code>"write-excel-file/universal"</code> — for cross-platform apps (browser, Node.js, etc)</summary>

######

<!-- Writes an `.xlsx` file in any supported environment, such as a browser or Node.js, but the output is limited to either an [`ArrayBuffer`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer) or a [`Blob`](https://developer.mozilla.org/en-US/docs/Web/API/Blob). -->

To create an `.xlsx` file and return a [`Blob`](https://developer.mozilla.org/docs/Web/API/Blob):

```js
await writeExcelFile(sheetData).toBlob()
```

To create an `.xlsx` file and return an [`ArrayBuffer`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer):

```js
await writeExcelFile(sheetData).toArrayBuffer()
```
</details>

<details>
<summary><code>"write-excel-file/universal-single-thread"</code> — for cross-platform apps that don't support <a target="_blank" href="https://developer.mozilla.org/docs/Web/API/Web_Workers_API/Using_web_workers">workers</a></summary>

######

Same as `"write-excel-file/universal"` but doesn't use workers under the hood.

Can be used in "lightweight" environments that don't support workers, such as:

* CloudFlare Workers
* Vercel Edge Functions
* AWS Low Latency Runtime.
</details>

## How to Use

Suppose that you'd like to create such `.xlsx` file:

| Name       | Date of Birth | Married | Kids |
| ---------- | ------------- | ------- | ---- |
| John Smith | 1/1/1995      | TRUE    | 3    |
| Kate Brown | 3/1/2010      | FALSE   | 0    |

You could specify it as an array of rows, each row being an array of cells — they call it a "2D array":

```js
const data = [
  ['Name', 'Date of Birth', 'Married', 'Kids'],
  ['John Smith', 1995-01-01T00:00:00.000Z, true, 3],
  ['Kate Brown', 2010-03-01T00:00:00.000Z, false, 0]
]

await writeExcelFile(data).toFile(...)
```

Or you could specify it as an array of JSON objects:

```js
const objects = [
  {
    name: 'John Smith',
    dateOfBirth: 1995-01-01T00:00:00.000Z,
    married: true,
    kids: 3
  },
  {
    name: 'Kate Brown',
    dateOfBirth: 2010-03-01T00:00:00.000Z,
    married: false,
    kids: 0
  }
]

await writeExcelFile(objects, { columns }).toFile(...)
```

Both approaches will be explained futher.

## Specify as 2D Array

Let's say you prefer specifying sheet contents as a 2D array. We call it "sheet data".

```js
const sheetData = [
  ['Name', 'Date of Birth', 'Married', 'Kids'],
  ['John Smith', 1995-01-01T00:00:00.000Z, true, 3],
  ['Kate Brown', 2010-03-01T00:00:00.000Z, false, 0]
]
```

It must be an array of rows. Each row must be an array of cells.

Each cell should be represented by a value — `string`, `number`, `boolean` or `Date` — or be `null` in case it's empty.

<!-- Pass "sheet data" to the default exported function, and it will create an `.xslx` file from it. -->

```js
await writeExcelFile(sheetData).toFile(...)
```

<!-- \* We `import` the function from `write-excel-file/node` because we plan to run it in Node.js. See [all supported environments](#import). -->

If you'd like to create an `.xlsx` file with multiple sheets, you could do so by specifying each sheet's name and data:

```js
await writeExcelFile([
  { sheet: 'Sheet 1', data: sheetData1 },
  { sheet: 'Sheet 2', data: sheetData2 }
]).toFile(...)
```

## Specify as Objects

<!-- Very often you just need to output an array of JSON objects to an `.xlsx` file, and you know which property should go into which column. -->

<!-- For example, suppose that you've got these JSON objects: -->

Let's say you have an array of objects:

```js
const objects = [
  { name: 'John Smith', dateOfBirth: 2000-01-05T00:00:00.000Z },
  { name: 'Kate Brown', dateOfBirth: 2005-04-03T00:00:00.000Z }
]
```

From which you'd like to create this kind of spreadsheet:

| Name | Date of Birth |
| - | - |
| John Smith | 1/5/2000 |
| Kate Brown | 4/3/2005 |

You just need to tell it how to map the objects' properties to spreadsheet columns:

```js
const columns = [
  {
    header: 'Name',
    value: object => object.name
  },
  {
    header: 'Date of Birth',
    value: object => object.dateOfBirth
  }
]
```

<!-- And then pass both `objects` and `columns`: -->

```js
await writeExcelFile(objects, { columns }).toFile(...)
```

Each column should be specified as an object with properties:

* (optional) `header` — describes the column header cell
  * Either a string or a cell object (more on cell objects later)
* (optional) `width` — column width (in characters)
  * A number
* `value` — get the value for each (non-header) cell in this column
  * A function of two arguments — `object` and `objectIndex` — that returns a cell value
* (optional) `type` — sets the Excel type for all (non-header) cells in this column
  * `String`, `Number`, `Boolean`, `Date` or [`"Formula"`](#formulas)
  * When not specified, will be derived from each cell's `value`
  * Can be used for empty cells

If you'd like to create an `.xlsx` file with multiple sheets, you could do so by specifying each sheet's `objects` and `columns`:

```js
await writeExcelFile([
  { sheet: 'Sheet 1', objects: sheet1Objects, columns: sheet1Columns },
  { sheet: 'Sheet 2', objects: sheet2Objects, columns: sheet2Columns }
]).toFile(...)
```

<!--
* (optional) `cell` — get the cell object for each (non-header) cell in this column
  * (more on cell objects later)
  * Replaces `value` and `type` properties
-->

<!-- * `cell` — describes each (non-header) cell in this column -->
  <!-- * A function of two arguments — `object` and `objectIndex` — that returns a cell value or a cell object -->

## Column Width

To set column widths (in "characters" rather than in "pixels"), pass a `columns` option:

```js
// Set Column #3 width to "20 characters".
const columns = [
  {},
  {},
  { width: 20 }, // in characters
  {}
]

await writeExcelFile(sheetData, { columns }).toFile(...)
```

### Objects

Same as for 2D array, each of the `columns` can specify a `width` property.

## Cell Object

Let's say you need to customize the visual style of some cells, or their output format. For that you'll have to specify those cells as objects rather than just values.

A cell object could have properties:

* `value` — cell value of any supported kind: `123`, `"abc"`, `true`, etc
* (optional) `type` — [cell type](#cell-type): if not specified, will be derived from the `value`
* (optional) `formula` — [formula](#formulas) to calculate the `value`
* (optional) `format` — [cell format](#cell-format): `"0.00%"`, `"mm/dd/yy"`, etc
* (optional) any [style properties](#cell-style) — `color`, `backgroundColor`, etc

### Example (2D Array)

For example, suppose that you'd like to create this kind of a spreadsheet:

| Order ID | Amount |
| - | - |
| 1 | $1,234.56 (in red) |
| 2 | $789.00 |

Here, `Order ID` is a regular number, but `Amount` number should be formatted in US Dollars. Also, the `Amount` number in the first row should be highlighted in red.

The data would be:

```js
[
  ['Order ID', 'Amount'],
  [1, { value: 1234.56, format: '[$$-409]#,##0.00', color: '#FF0000' }],
  [2, { value: 789, format: '[$$-409]#,##0.00' }]
]
```

### Example (Objects)

If you're passing JSON objects, and you need to customize the visual style of some cells, or their output format, then you'll have to replace the corresponding `columns`'s `value()` and `type` properties with a `cell()` property, which must be a function that returns a cell object.

```js
const columns = [
  // 1st column: "Name"
  {
    // Header cell:
    header: {
      // Cell value:
      value: 'Name',
      // Style:
      fontWeight: 'bold'
    },
    // Every non-header cell:
    cell: (object, objectIndex) => ({
      // Cell value:
      value: object.name,
      // Style:
      color: 'red'
    })
  },

  // 2nd column: "Date of Birth"
  {
    // Header cell:
    header: {
      value: 'Date of Birth',
      // Style:
      fontWeight: 'bold'
    },
    // Every non-header cell:
    cell: (object, objectIndex) => ({
      // Cell value:
      value: object.dateOfBirth,
      // Custom format:
      format: 'm/d/yyyy'
    })
  }
]
```

## Cell Type

A cell object could also specify a `type` property — the Excel type of the cell. When not specified, it will be automatically derived from the `value` property, or default to `String` if the `value` is empty or not supported.

Possible `type`:
* `String` — Example: `type: String` and `value: "Text"`
* `Number` — Example: `type: Number` and `value: 123`
* `Boolean` — Example: `type: Boolean` and `value: true`
* `Date` — Example: `type: Date` and `value: new Date()`

## Cell Format

A custom output `format` could be specified for cells with `type`: `Number`, `Date`, `String` or [`"Formula"`](#formulas). Its purpose is to display the "raw" cell value — for example, a number or a date — in a particular way: as a floating-point number with a specific number of decimal places, or as a percentage, or maybe as a date in a particular date format, etc.

<!--
* `formatId: number` — A [built-in](https://xlsxwriter.readthedocs.io/format.html#format-set-num-format) Excel data format ID (like a date or a currency). Example: `4` for formatting `12345.67` as `12,345.67`.
-->

There're many [standardized formats](https://xlsxwriter.readthedocs.io/format.html#format-set-num-format) to choose from.

Below are some of the commonly used `Number` formats.

  * `0.00` — Floating-point number with 2 decimal places. Example: `1234.56`.
  * `0.000` — Floating-point number with 3 decimal places. Example: `1234.567`.
  * `#,##0` — Number with a comma as a thousands separator, as used in most English-speaking countries. Example: `1,234,567`.
  * `#,##0.00` — Currency, as in most English-speaking countries. Example: `1,234.50`.
  * `0%` — Percents. Example: `30%`.
  * `0.00%` — Percents with 2 decimal places. Example: `30.00%`.

All `Date` cells must specify a `format`, unless a default sheet-wide [`dateFormat`](#sheet-options) option has been specified.

  * Note that `/` is treated not as a literal `"/"` character but rather a locale-aware date separator token, which could render differently depending on the user's locale.
  * `mm/dd/yy` — US date format. Example: `12/31/00` for December 31, 2000.
  * `mmm d yyyy` — Example: `Dec 31 2000`.
  * `d mmmm yyyy` — Example: `31 December 2000`.
  * `dd/mm/yyyy hh:mm AM/PM` — US date-time format. Example: `31/12/2000 12:30 AM`.
  * or any other format where:

    * `yy` — Last two digits of a year number.
    * `yyyy` — Four digits of a year number.
    * `m` — Month number without a leading `0`.
    * `mm` — Month number with a leading `0` (when less than `10`).
    * `mmm` — Month name (short).
    * `mmmm` — Month name (long).
    * `d` — Day number without a leading `0`.
    * `dd` — Day number with a leading `0` (when less than `10`).
    * `h` — Hours without a leading `0`.
    * `hh` — Hours with a leading `0` (when less than `10`).
    * `mm` — Minutes with a leading `0` (when less than `10`).
    * `ss` — Seconds with a leading `0` (when less than `10`).
    * `AM/PM` — Either `AM` or `PM`, depending on the time.

A `String` cell could also specify a `format`.

  * It could specify `@` format in order to explicitly declare itself being of "Text" type rather than the default "General" type. The point is, this way Microsoft Excel won't attempt to "intelligently" interpret the `String` cell value as a number or a date, as it usually does by default. For example, by default, if a `String` cell value is `"123456"`, Microsoft Excel will try to display it as a `123,456` number rather than a `"123456"` string.

## Cell Style

Cell style properties:

* Dimensions
  * `height: number` — Row height, in "points".

* Combine cells
  * `columnSpan: number` — Column span. Specifying `columnSpan: N` will combine a given cell with `N - 1` of the next cells in the same row. Such combined cells will visually appear as a single one when viewing the spreadsheet, but in the `sheetData` structure those cells should still stay separate. In that case, all the cells except the first one will simply be ignored. One could use `null` or `undefined` to represent such ignored cells. For example, if the first cell in a row spans 3 columns, then the row could look like `[{ value: 'Text', columnSpan: 3 }, null, null, { value: 'After text' }]`.

  * `rowSpan: number` — Row span. Specifying `rowSpan: N` will combine a given cell with `N - 1` of the cells below it in the same column. Such combined cells will visually appear as a single one when viewing the spreadsheet, but in the `sheetData` structure those cells should still stay separate. In that case, all the cells except the top one will simply be ignored. One could use `null` or `undefined` to represent such ignored cells. For example, if the top left cell spans 2 rows, then the first row could look like `[{ value: 'A1-A2', rowSpan: 2 }, { value: 'B1' }]` and the second row could look like `[null, { value: 'B2' }]`.

* Alignment

  * `align: string` — Horizontal alignment of cell content. Available values: `"left"`, `"center"`, `"right"`.

  * `alignVertical: string` — Vertical alignment of cell content. Available values: `"top"`, `"center"`, `"bottom"`.

  * `textRotation: number` — Text rotation angle. Values from `-90` to `90` are supported. Positive values rotate the text counterclockwise, and negative values rotate the text clockwise.

  * `indent: number` — Horizontal indentation level for the cell content.

  * `wrap: boolean` — Set to `true` to ["wrap"](https://www.excel-easy.com/examples/wrap-text.html) text when it overflows the cell.

* Font
  * `fontFamily: string` — Can be used to print text in a custom font family. Example: `"Calibri"`.
  * `fontSize: number` — Can be used to print text in a custom font size. Example: `12`.
  * `fontWeight: string` — Can be used to print text in bold. Available values: `"bold"`.
  * `fontStyle: string` — Can be used to make text appear italicized. Available values: `"italic"`.

* Text style
  * `textColor: string` — Cell text color (in hexademical format). Example: `"#aabbcc"`.
  * `textDecoration: object` — Can be used to decorate text.
    * `underline: boolean` — Draws an underline below the text.
    * `doubleUnderline: boolean` — Draws a double underline below the text.
    * `strikethrough: boolean` — Draws a horizontal line through the middle of the text.

* Fill
  * `backgroundColor: string` — Cell background color (in hexademical format). Example: `"#aabbcc"`.
  * `fillPatternStyle: string` — Cell fill pattern style, when a certain fill pattern should be used. Example: `"lightGrid"`.
  * `fillPatternColor: string` — Cell fill pattern color (in hexademical format), when a certain fill pattern should be used. Example: `"#aabbcc"`.

* Border
  * `borderColor: string` — Cell border color. Example: `"#aabbcc"`.
  * `borderStyle: string` — Cell border style. Example: `"thick"`.
    * `leftBorderColor`
    * `leftBorderStyle`
    * `rightBorderColor`
    * `rightBorderStyle`
    * `topBorderColor`
    * `topBorderStyle`
    * `bottomBorderColor`
    * `bottomBorderStyle`

<!-- * `width: number` — Approximate column width (in characters). Example: `20`. -->

## Sheet Options

The following sheet-specific options could be passed as part of the second argument to `writeExcelFile()` function:

* `sheet: string` — The name of the sheet.
* `columns: object[]` — Column widths.
* `orientation: string` — Sheet orientation. Default is `"portrait"`. Possible values: `"portrait"`, `"landscape"`.
* `dateFormat: string` — Default `format` that will be used for all `Date` cells. Example: `"mm/dd/yyyy"`.
* `stickyRowsCount: number` — Makes a given number of top rows "sticky" (Excel calls them "frozen").
* `stickyColumnsCount: number` — Makes a given number of columns at the start "sticky" (Excel calls them "frozen").
* `showGridLines: boolean` — Pass `false` to hide grid lines.
* `rightToLeft: boolean` — Pass `true` to use right-to-left layout. This is used in right-to-left languages like Arabic.
* `zoomScale: number` — Initial zoom factor. For example, `1.5` would scale the sheet to 150%.

## Global Options

The following options are not specific to any particular sheet and apply to the entire `.xlsx` file:

* `fontFamily: string` — Default font family for all sheets. Example: `"Calibri"`.
* `fontSize: number` — Default font size for all sheets. Example: `11`.
* `features: Feature[]` — Additional third-party ["features"](#features) that may extend the functionality of this package in any custom way.

These options can be passed after any other arguments, i.e. as a third argument when writing a single-sheet file or as a second argument when writing a multi-sheet file.

## Multiple Sheets' Options

If you'd like to output an `.xlsx` file with multiple sheets, each sheet will have to be specified as a separate object, with separate [sheet options](#sheet-options).

```js
await writeExcelFile([
  { sheet: 'Sheet 1', data: data1, orientation: 'portrait', stickyRowsCount: 1, ... }
  { sheet: 'Sheet 2', data: data2, orientation: 'landscape', stickyColumnsCount: 1, ... }
]).toFile(...)
```

## Workers

This package uses [workers](https://developer.mozilla.org/docs/Web/API/Web_Workers_API/Using_web_workers) for multi-threading when unzipping an `.xlsx` file (except Node.js).

But if you have an issue with workers, you can just turn them off by passing a `worker: false` option, and it will switch to single-threaded mode.

<details>
<summary>Example</summary>

######

```js
await writeExcelFile(sheetData, { worker: false }).toFile(...)
```
</details>

## Content Security Policy

If you happen to get this error:

> Content-Security-Policy: The page's settings blocked a worker script (worker-src) at blob:… because it violates the following directive: "…"

Then it means that your website has been configured with an overly-strict [Content Security Policy](https://developer.mozilla.org/docs/Web/HTTP/Guides/CSP), preventing the page from accessing non-pre-approved URLs.

<details>
<summary>How to fix</summary>

######

To fix that, you'll have to [explicitly](https://centralcsp.com/en/blog/csp-blob-scheme) allow `"blob":` URLs in your `Content-Security-Policy` header:

```
Content-Security-Policy: worker-src 'self' blob:
```

And if you don't feel like doing that, you can just [disable workers](#workers).
</details>

## Convert Objects To 2D Array

If you're passing JSON objects and `columns`, but you still need to customize the output sheet structure, then you could do so by first converting those JSON objects to sheet data 2D array, and then passing that 2D array to `writeExcelFile()` function, as usual, with same `columns` to set column widths.

<details>
<summary>Using <code>mapObjectsToDataRows()</code> function to convert JSON objects to sheet data.</summary>

######

```js
import writeExcelFile, { mapObjectsToDataRows } from 'write-excel-file/node'

const sheetData = mapObjectsToDataRows(objects, columns)

await writeExcelFile(sheetData, { columns }).toFile(...)
```
</details>

## Formulas

A [cell object](#cell-object) can specify a `formula` property if the cell value should be calculated using a formula. Example: `"AVERAGE(A1:A10)"`.

In that case, you must also specify either a `type` — the type of the formula result — or a pre-computed `value` (or both, if you want).

Why specify a pre-computed `value`? Because this package won't pre-compute it for you. Not specifying a pre-computed `value` is totally fine with any spreadsheet viewer application because they do evaluate formulas at runtime anyway. Yet, simpler `.xlsx` file readers like [read-excel-file](https://www.npmjs.com/package/read-excel-file) that don't support formula calculation at runtime will have a hard time reading such cells and may just give up and read such cells as empty when they realize that there's no pre-computed value.

## Features

This package is minimal yet extensible — with the help of an AI agent, a developer can add virtually any custom "feature" to it.

```js
// Import TypeScript interfaces called `Feature` and `FileContent`.
import type { Feature, FileContent } from 'write-excel-file/node'

// This is an implementation of a custom "feature" (more on that later).
// It must implement the `Feature` TypeScript interface.
const myCustomFeature: Feature<FileContent> = {
  ...
}

// Include your feature in the list of `features` when calling `writeExcelFile()`.
await writeExcelFile(
  data,
  { sheet: 'Sheet Name' },
  { features: [myCustomFeature] }
).toFile(...)
```

So what can it do?

An `.xlsx` file is really just a `*.zip` archive with the `.zip` file extension renamed to `.xlsx`. If one renames an `*.xslx` file to a `*.zip` file and unpacks it, one could see that it has a certain directory structure and contains certain `*.xml` files. A "feature" implementation could "hook" into creating those `*.xml` files — `xl/styles.xml`, `xl/worksheets/sheet{id}.xml`, etc — to transform their content in any desired way.

<details>
<summary>Read more</summary>

######

When implementing a "feature", there're two ways of modifying the `*.xml` files: either by "raw" XML markup manipulation, or by representing the XML tree as a JSON structure and then manipulating the XML attributes as if they were JSON properties. A developer could choose whatever way is more convenient.

Manipulating XML attributes as JSON properties works on a per-element basis. It currently only works for `xl/worksheets/sheet{id}.xml` and `xl/workbook.xml` files. To use it, define a `transformElementAttributes()` or `transformElementContent()` function. See the TypeScript definition for more details.

When choosing "raw" XML markup manipulation, one could utilize the few ["helper" functions](https://gitlab.com/catamphetamine/write-excel-file/-/tree/main/source/xml) that are available for import from `write-excel-file/utility` subpackage — the built-in "features" use these same helper functions:

* `findElement(xml, 'tag')` — Finds a single `<tag/>` element.
* `findElementInsideElement(xml, 'tag', enclosingElement)` — Finds a single `<tag/>` element inside a given element.
* `getChildElements(xml, element)` — Returns all child elements of a given element.
* `getOpeningTagMarkup('tag', { attribute: 'value' })` — Returns XML for an opening `<tag>` with given attributes.
* `getClosingTagMarkup('tag')` — Returns XML for a closing `</tag>`.
* `getSelfClosingTagMarkup('tag', { attribute: 'value' })` — Returns XML for a self-closing `<tag/>` with given attributes.
* `insertElementMarkupAccordingToOrderOfSiblings(xml, elementXml, orderOfSiblings, 'parentTagName', ...)` — Inserts a given markup of a single element in a given `xml` string at a given "path" of parent element(s) while maintaining a pre-defined of siblings.
  * Use this function whenever inserting a new element in an `.xml` file. The reason is that `.xlsx` file format is extremely sensitive to the order of elements, and maintaining the correct order of siblings is essential to avoid a "corrupt file" error when opening the resulting file in a spreadsheet viewer application.
  * They say that the correct order of siblings is specified in the XML "schemas" (`.xsd` files) in "Part 4" of the [ECMA-376 Office Open XML File Formats](https://en.wikipedia.org/wiki/Office_Open_XML)" specification. I didn't check it out though because that whole thing looks extremely convoluted. What I did instead is I asked Google AI about "xlsx sheet.xml elements order" and it did output some list that I used as a reference. In order to not have to google for the correct order of siblings every time, I put it in a utility function called `getOrderOfSiblings()`. Although, it only returns the order of siblings for just the top-level tags of a few commonly-encountered `.xml` files.
  * Example: `insertElementMarkupAccordingToOrderOfSiblings(xml, '<child1/>', ['child1', 'child2', 'child3'], 'parent')` will insert `<child1/>` inside the first `<parent>` element in the `xml` string.
  * Optionally, the insertion "path" could be specified in more detail by passing not just a single parent tag name but a chain of parent tag names that works its way up. For example, `insertElementMarkupAccordingToOrderOfSiblings(xml, '<child1/>', ['child1', 'child2', 'child3'], 'parent1', 'parent2')` will insert `<child1/>` inside the first `<parent1>` element of the first `<parent2>` element in the `xml` string.
  * In case of using `getOrderOfSiblings()` function, there's a shortcut: `insertElementMarkupAccordingToOrderOfSiblings(xml, fileName, 'parent2', 'parent1', '<child1/>')`. It will insert `<child1/>` inside the first `<parent1>` element of the first `<parent2>` element in the `xml` string.
* `getOrderOfSiblings(fileName, 'parentTagName1', ...)` — One could use it to get the `orderOfSiblings` argument for `insertElementMarkupAccordingToOrderOfSiblings()` function.
  * The list of file names or tag names supported by this function is nowhere near complete, so don't rely on it too much. Currently, it only supports 3 file names, and in those files it only supports the top-level tags. The file names are: `xl/workbook.xml`, `xl/styles.xml` and `xl/worksheets/sheet{id}.xml`.
* `replaceElement(xml, element, replacementXml)` — Replaces `element` with a given substring.
* `getMarkupInsideElement(xml, element)` — Returns the XML inside a given `element`.
* `setMarkupInsideElement(xml, element, replacementXml)` — Replaces the XML inside a given `element`.
* `prependMarkupInsideElement(xml, element, addedXml)` — Prepends XML inside a given `element`.
* `appendMarkupInsideElement(xml, element, addedXml)` — Appends XML inside a given `element`.
* `sanitizeAttributeName('attribute')` — "Sanitizes" a string for output as an attribute name. Removes any illegal characters. Escapes any "special" characters.
* `sanitizeAttributeValue('value')` — "Sanitizes" a string for output as an attribute value. Removes any illegal characters. Escapes any "special" characters.
* `sanitizeTextContent('text')` — "Sanitizes" a string for output as text content of an XML element. Removes any illegal characters. Escapes any "special" characters.
* `escapeXString('text')` — Escapes text content or attribute value according to the rules of escaping an `ST_Xstring`. Use it on any text content or attribute value that is defined as `ST_Xstring` in the ECMA-376 SpreadsheetML schema (`sml.xsd`).
* `getCellAddress(rowIndex, columnIndex)` — Converts cell row and column indexes to an address like `A1`, `B2`, etc.
* `convertDateToSerialNumber(date)` — Converts a `Date` to an XLSX ["serial number"](https://support.microsoft.com/en-us/office/date-systems-in-excel-e7fe7167-48a9-4b96-bb53-5612a800b487).

Now that you've seen the available tools for manipulating those `.xml` files, let's look at how to implement an actual "feature":

* Learn by example. There're a few "feature" implementations in the [./source/xlsx/features](https://gitlab.com/catamphetamine/write-excel-file/-/tree/main/source/xlsx/features) directory of the code repository.
* After that, refer to the [definition](https://gitlab.com/catamphetamine/write-excel-file/-/blob/main/types/Feature.d.ts) of the `Feature` TypeScript interface. Also see [./types/features](https://gitlab.com/catamphetamine/write-excel-file/-/tree/main/types/features) directory for TypeScript definitions of the built-in "features".
* Optionally, see an [example](https://gitlab.com/catamphetamine/write-excel-file/-/blob/main/README_FEATURE_SENSITIVITY_LABEL.md) that adds a "sensitivity label" feature.

The general idea is that any "feature" has "raw" unrestricted read/write access to any of the files inside the `.xlsx` file. This means that anything is possible to implement. But it's not necessarily the most convenient way. More likely, implementing a feature will involve manipulating the markup of multiple `.xml` files through juggling with different elements and attributes in order to cover all possible cases, which is gonna feel clunky. But at the end of the day, flexibility outweighs convenience. For me as a "core" maintainer, at least.

If a "feature" needs to introduce new [properties](#sheet-options) in `sheetOptions` object, it could "patch" the existing `SheetOptions` TypeScript type:

```ts
// Create a file called "read-excel-file.d.ts" somewhere in your "src" directory, with the following contents:

import 'read-excel-file/node'

declare module 'read-excel-file/node' {
  export interface SheetOptions {
    myCustomOption?: string;
    anotherCustomOption?: boolean;
  }
}
```

If a "feature" needs access to sheet data, simply pass it as an argument to the feature constructor:

```js
await writeExcelFile(
  sheetData, sheetOptions, { features: [feature(sheetData)] }
).toFile('/path/to/output-file.xlsx')
```

P.S. When implementing a "feature", don't rely too much on the `.xlsx` file contents to have any particular shape or form (within reason). For example, don't really assume the XML markup in those files to have a certain fixed shape or to maintain a particular fixed order of elements or their attributes. That's because in future versions of this package, the XML markup inside those `.xml` files may potentially be refactored, with some elements considered "unnecessary" and being removed, or non-previously-existing elements being added by default. This means that `transform` functions shouldn't rely on a particular order of existing elements or attributes to find-and-replace those, nor should they presume any particular elements or attributes to not already exist when adding those, i.e. perhaps they should check before adding, in which case perhaps prefer using `transform` over `insert` (see `stickyRowsOrColumns` feature [code](https://gitlab.com/catamphetamine/write-excel-file/-/blob/main/source/xlsx/features/stickyRowsOrColumns.js) for an example). Analogous, `files.write` functions could use `read()` function to check if a file with such name already exists. And to avoid any potential conflicts when introducing a new "relationship ID", consider using a unique "namespace" so that it looks like `rId-${namespace}-1` rather than just `rId1`.

P.P.S. Also note that the `.xlsx` document specification (officially called "[ECMA-376 Office Open XML File Formats](https://en.wikipedia.org/wiki/Office_Open_XML)") dictates a specific order of each and every XML element, and breaking that order will result in a "corrupt file" error when opening the file in a spreadsheet viewer application.

Final words: This package intentionally offloads any non-essential stuff to custom "features". The reason is to prevent this package from growing into a monster of a software that Excel is. Modularity is the only way to combat complexity. Bend under the pressure of merging "just this one" "small" feature that a particular for-profit company really needs in order to please their bosses and eventually the package turns into an unmaintainable bloated mess. Consider how you even got here — a myriad of feature-complete alternatives exist out there and yet you preferred this one for some reason. The less the "core" is, the less intention I'd have to "abandon" maintaining this software.
</details>

######

Here're some of the third-party features submitted by other developers.

* [`@onparallel/write-excel-file-data-validation`](https://www.npmjs.com/package/@onparallel/write-excel-file-data-validation) — Adds interactive user input "data validation" when editing a spreadsheet: choosing a value from a [pre-defined list](https://www.youtube.com/shorts/9GX3kbfWxj0), restricting a numeric/integer/date/time value to a [certain range](https://www.youtube.com/shorts/pysK1Z0YJNk), adding [text length](https://www.youtube.com/shorts/9leDTxRNUA0) constraints, or validating user input using custom [formulas](https://www.youtube.com/watch?v=bDXQy60BcT4) in "tricky" cases.
* [`@onparallel/write-excel-file-hide-rows-and-columns`](https://www.npmjs.com/package/@onparallel/write-excel-file-hide-rows-and-columns) — Allows hiding certain rows or columns.

## Document Properties ("Advanced Properties", "Metadata")

An `.xlsx` file can [include metadata](https://www.youtube.com/watch?v=Ysy-fIn5Jxk) such as title, subject, author's name, tags, creation date, [etc](https://gitlab.com/catamphetamine/write-excel-file/-/blob/main/types/features/meta.d.ts).

<details>
<summary>To add metadata, use <code>meta</code> feature.</summary>

######

```js
import { meta, type Meta } from 'write-excel-file/features'

const documentProperties: Meta = {
  title: 'Annual Report',
  subject: 'Numbers & Graphs',
  creator: 'John Smith',
  keywords: 'report, accounting, annual',
  created: new Date()
}

await writeExcelFile(sheetData, sheetOptions, {
  features: [meta(documentProperties)]
}).toFile(...)
```
</details>

## AutoFilter

[AutoFilter](https://www.youtube.com/watch?v=h3SwDMjL78c) adds a little down-arrow button on the table header cells. It can be used to quickly sort and filter the contents of the table by a column value.

<details>
<summary>To add an "AutoFilter" to a sheet, pass <code>autoFilter</code> option.</summary>

######

"AutoFilter" must be added to a range of rows and columns. The range must cover both the header row and the data rows. The header row gets the dropdown buttons, and its cell values become the filter names. It can also be combined with `stickyRowsCount: 1` option so that the header row stays visible while scrolling.

To add an "AutoFilter" across the entire sheet — from top to bottom, from first to last column:

```js
// Top row is the header row.
// Add filtering on all columns.
// The rest of the rows are all data rows.
await writeExcelFile(sheetData, { autoFilter: true })
```

To add an "AutoFilter" across a given row and column range:

```js
await writeExcelFile(sheetData, {
  // Second row is the header row.
  // Add filtering on columns from `3` to `5`.
  // The data ends at row `100`.
  autoFilter: {
    from: { row: 2, column: 3 },
    to: { row: 100, column: 5 }
  }
})
```
</details>

## Printed-Page Header & Footer

[Printed-page "header" and "footer"](https://www.youtube.com/watch?v=UbYcYXfHwII) are the content that will be repeated at the top and at the bottom of every printed page.

<details>
<summary>To add a printed-page "header" or "footer" to a sheet, pass <code>printedPageHeader</code> or <code>printedPageFooter</code> option, and enable <code>printedPageHeaderFooter</code> feature.</summary>

######

Printed-page "header" or "footer" can only contain text, and although images are possible, they aren't currently supported.

Both "header" and "footer" content could be split into 3 parts: left, center and right. For example, a "header" could consist of a document code on the left, a title in the center, and "Page 1 of 3" on the right. So when specifying `printedPageHeader` or `printedPageFooter` option for a sheet, the value should be an object with three optional string properties: `left`, `center` and `right`.

```js
import { printedPageHeaderFooter } from 'write-excel-file/features'

const sheetOptions = {
  printedPageHeader: { left: 'DOC-001', center: 'Budget' },
  printedPageFooter: { center: 'Page &P of &N' }
}

await writeExcelFile(sheetData, sheetOptions, { features: [printedPageHeaderFooter] }).toFile(...)
```

Each string can be no longer than `255` characters, and may include special control sequences starting with an `&` character — those're called "formatting codes":

* Change the appearance:
  * Turn on or turn off text style:
    * `&B` — bold. `&I` — italic. `&U` — underline. `&E` — double underline. `&S` — strikethrough. `&X` — superscript. `&Y` — subscript.
  * Set the font:
    * `&"Arial,Bold"` — font.
    * `&12` — font size, in points.
    * `&KFF0000` — text color, in `RRGGBB` format.
* Insert value:
  * `&P` — page number. `&N` — number of pages.
  * `&D` — date. `&T` — time.
  * `&A` — sheet name.
  * `&F` — file name. `&Z` — file path.
* Insert media:
  * `&G` — picture, not supported.
* Insert literal:
  * `&&` — a literal ampersand.

A literal ampersand must be written as `&&` in order to not confuse it with a start of a "formatting code". For example, `"R&D"` should be written as `"R&&D"`.
</details>

## Images

An `.xlsx` file could include images. Images reside in their own layer above any other data in a sheet. Each separate sheet has its own separate layer of images.

<details>
<summary>To add images to a sheet, pass them as <code>images</code> option.</summary>

######

```js
const images = [
  { width: 100, ... },
  { width: 200, ... }
]

await writeExcelFile(sheetData, { images }).toFile(...)
```

An image object should have properties:

* `content` — Image content.
  * Browser: `File` or `Blob` or `ArrayBuffer`.
  * Node: Readable `Stream` or `Buffer` or `Blob`.
* `contentType` — MIME content type of the image. Example: `"image/jpeg"`.
* `width` — Image width, in pixels.
* `height` — Image height, in pixels.
* `dpi` — Image "DPI" (aka "dots per inch").
  * For legacy reasons described in the [document](https://gitlab.com/catamphetamine/write-excel-file/-/blob/main/docs/IMAGES.md#image-dimensions), images in XLSX documents are measured not pixels but in some other weird measurement units. Mapping image pixels to those weird measurement units requires knowing a "DPI" of an image.
  * The usual "DPI" of an image is either `72` or `96`. Both values are equally meaningless. Pick one or the other.
  * To find out an image's DPI in Windows, open file "Properties" and go to "Details" tab. There, it will say "Horizontal resolution" and "Vertical resolution".
  * If, after writing an `.xlsx` file, an image looks too large then try specifying a higher DPI. Conversely, if an image looks too small then try specifying a lower DPI.
* `anchor` — The cell that the image is positioned against. In other words, the image's top left corner is tied to the anchor cell's top left corner.
  * `row` — Cell row number, starting with `1`.
  * `column` — Cell column number, starting with `1`.
* `offsetX` — (optional) Image horizontal offset, in pixels, relative to the anchor cell.
* `offsetY` — (optional) Image vertical offset, in pixels, relative to the anchor cell.
* `title` — (optional) Image title.
* `description` — (optional) Image description.

<!-- The implementation details are described in a [document](https://gitlab.com/catamphetamine/write-excel-file/-/blob/main/docs/IMAGES.md). -->
</details>

## Conditional Formatting

[Conditional Formatting](https://www.w3schools.com/excel/excel_conditional_formatting.php) is an `.xlsx` standard feature that applies a given style to cells that meet a certain condition.

<details>
<summary>To apply conditional formatting to a sheet, pass a list of conditional formatting rules as <code>conditionalFormatting</code> option.</summary>

######

```js
// An example of one conditional formatting rule
const conditionalFormatting = [{
  cellRange: {
    from: {
      row: 2,
      column: 1
    },
    to: {
      row: 3,
      column: 1
    }
  },
  condition: {
    operator: '>',
    value: 100
  },
  style: {
    backgroundColor: '#cc0000'
  }
}]

await writeExcelFile(sheetData, { conditionalFormatting }).toFile(...)
```

A conditional formatting rule is defined by properties:

* `cellRange` — An object specifying a cell range that the rule could be applied to, i.e. it limits the bounds of the rule.
  * `from` — Top-left cell
  * `to` — Bottom-right cell
  * Each cell is defined by:
    * `row` — Row number (starting from `1`)
    * `column` — Column number (starting from `1`)
* `condition` — An object specifying a condition that has to be met in order for the rule to be applied to a given cell.
  * Matching a cell by its value:
    * Compare to a single `value`:
      * `{ operator: '<', value: 100 }` — Matches any cells having a numeric value less than `100`.
    * Compare to two values — `value` and `value2`:
      * `{ operator: '...', value: 100, value2: 200 }` — Matches any cells having a numeric value between `100` and `200` (inclusive).
    * Available `operator`s: `<`, `>`, `<=`, `>=`, `=`, `!=`, `...`
    * A `value` could be a number, a string or a `Date`.
  * Matching an entire row by a formula:
    * `{ formula: '$A1="ERROR"' }` — Matches all rows having text `ERROR` in column `A`.
      * This dollar-sign technique is called "Mixed Reference with Fixed Column".
* `style` — An object specifying the cell style to apply to matching cells.
  * Supports a subset of [cell style](#style) properties:
    <!-- * Font family -->
    <!-- * Font size -->
    * Font weight
    * Font style
    * Text decoration
    * Text color
    * Background color
    * Fill
    * Border

P.S. When viewing a spreadsheet, if multiple conditional formatting rules "conflict" over the same cell, only the first rule to match the condition will be applied to that cell.
</details>

<details>
<summary>It can also draw <a target="_blank" href="https://www.youtube.com/watch?v=pMbBZzlPdrQ">Data Bars</a> inside cells within the specified range.</summary>

######

<!-- A "data bar" fills each cell of the range with a bar whose length is proportional to that cell's value, relative to the smallest and largest values in the range. It is a way to make a column of numbers readable at a glance without adding a chart. -->

```js
const conditionalFormatting = [{
  cellRange: {
    from: {
      row: 2,
      column: 3
    },
    to: {
      row: 100,
      column: 3
    }
  },
  dataBar: {
    // The color of the bar.
    color: '#cc0000',
    // Whether it should show or hide the cell value itself.
    // Pass `false` to hide the cell's value. Defaults to `true`.
    showValue: false
  }
}]
```

Sidenote: This is the original ("2007") flavor of a data bar. The extended ("2010") one that adds gradients, borders and bars for negative values is not supported.
</details>

## Performance

Here're the results of writing sample `.xlsx` files of different size:

|File Size| Browser  | Node.js  |
|---------|----------|----------|
|   1 MB  | 0.2 sec. | 0.2 sec. |
|  10 MB  | 1.5 sec. | 1.5 sec. |
|  50 MB  | 8.0 sec. | 8.0 sec. |

To run the benchmark in Node.js, clone the repository, run `npm install` and then `npm run test:benchmark`.

To run the benchmark in a web browser, open `benchmark.html` page.

#### Under the Hood

How it works is it first creates a bunch of `.xml` files from spreadsheet data and then compresses those `.xml` files into an `.xlsx` archive, which is just a `.zip` archive with an `.xlsx` "file extension".

The XML generation part is "asynchronous" in Node.js and "synchronous" in web browsers.

The zipping part is "asynchronous" in Node.js and conditionally "asychronous" in web browsers (i.e. it is "asynchronous" only for `.xml` files larger than `160 KB`).

## Browser Support

This package uses [web workers](https://caniuse.com/webworkers), so any web browsers released since around 2011 are considered supported, perhaps even Internet Explorer 10, although I didn't really check.

<!-- Note that Internet Explorer doesn't support [`Promise`](https://developer.mozilla.org/ru/docs/Web/JavaScript/Reference/Global_Objects/Promise)s, so you'd have to include a [polyfill](https://www.npmjs.com/package/promise-polyfill) for them. -->

## Known Issues

### AWS S3: "Cannot determine length of [object Object]"

This happens when passing an `.xlsx` file stream as `Body` to `S3.putObject()`.

<!-- ```js
await new AWS.S3().putObject({
  Bucket: ...,
  Key: ...,
  Body: readStream,
  ContentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
}).promise()
``` -->

The reason is that AWS S3 [only accepts streams of known length](https://github.com/aws/aws-sdk-js/issues/2961), and the length of an `.xlsx` file (which is just a `.zip` file) can't be known in advance.

Workaround for AWS SDK v2: write `sheetData` to a `Buffer` instead of a `Stream`, and then pass it as `Body`.

Workaround for AWS SDK v3: use [`Upload`](https://github.com/aws/aws-sdk-js/issues/2961#issuecomment-868352176) class from `@aws-sdk/lib-storage` package instead of `PutObjectCommand` from `@aws-sdk/client-s3` package.
</details>

## CDN

To include this library directly via a `<script/>` tag on a page, one can use any npm CDN service, e.g. [unpkg.com](https://unpkg.com) or [jsdelivr.com](https://jsdelivr.com)

```html
<script src="https://unpkg.com/write-excel-file@[version]/bundle/write-excel-file.min.js"></script>

<script>
  writeXlsxFile(data, { fileName: 'file.xlsx' })
</script>
```

<!--
## References

This project was inspired by [`zipcelx`](https://medium.com/@Nopziiemoo/create-excel-files-using-javascript-without-all-the-fuss-2c4aa5377813) package.
-->

<!--
## Babel Runtime Dependency

There's a `@babel/runtime` dependency specified in `package.json`. That dependency is only used in Node.js. Specifically, in `write-excel-file/modules/export/writeExcelFileNode.js` file.

```js
import _asyncToGenerator from "@babel/runtime/helpers/asyncToGenerator";
import _regeneratorRuntime from "@babel/runtime/regenerator";
```

There, `@babel/runtime` is only used to `import` the "generator"/"regenerator" thing which polyfills `async`/`await` support in older versions of Node.js.

This dependency could be removed if `writeExcelFileNode.js` file was rewritten without the use of `async`/`await`.
-->

## Contributors

* [Marco "Gatto" Boffo](https://github.com/scaccogatto) — Added "Data Bar" feature ([1](https://github.com/catamphetamine/write-excel-file/pull/20)). Added "AutoFilter" feature ([1](https://github.com/catamphetamine/write-excel-file/pull/19)).
* [Isaac Laquerre](https://github.com/IsaacLaquerre) — Added "conditional formatting" feature ([1](https://github.com/catamphetamine/write-excel-file/pull/10)). Added "zoom scale" feature ([1](https://github.com/catamphetamine/write-excel-file/pull/10)). Fixed a minor presentational bug when all sheet tabs were initially shown as selected ([1](https://github.com/catamphetamine/write-excel-file/pull/10)).
* [@Monotoby](https://github.com/Miniontoby) — Added images feature ([1](https://gitlab.com/catamphetamine/write-excel-file/-/merge_requests/5))
* [Arthur Duarte](https://github.com/arthurduarte1) — Added "Header & Footer" feature ([1](https://gitlab.com/catamphetamine/write-excel-file/-/merge_requests/11))
* [Waldir Denver](https://gitlab.com/wdenver2007) — Added `showGridLines` option ([1](https://gitlab.com/catamphetamine/write-excel-file/-/merge_requests/2))
* [Alexis Joel Leite Paracampo](https://github.com/AlexisLeite) — Added `textRotation` parameter ([1](https://github.com/catamphetamine/write-excel-file/pull/7))
* [Oba Yang](https://github.com/zzoraemon043) — Fixed output of strings that look like `_xHHHH_` ([1](https://github.com/catamphetamine/write-excel-file/pull/26)). Fixed conversion from `Date` to "serial" ([1](https://github.com/catamphetamine/write-excel-file/pull/25)). Fixed duplicate sheet names ([1](https://github.com/catamphetamine/write-excel-file/pull/23)). Fixed incorrect filtering of "illegal" XML 1.0 characters ([1](https://github.com/catamphetamine/write-excel-file/pull/22)). Fixed unescaped quotes in conditional formatting value ([1](https://github.com/catamphetamine/write-excel-file/pull/28)). Fixed use of `Date` values in conditional formatting rules ([1](https://github.com/catamphetamine/write-excel-file/pull/29)).
* [Aryan Katiyar](https://github.com/Kelpy2004). Fixed fallback behavior of `fillPatternColor`/`backgroundColor` ([1](https://github.com/catamphetamine/write-excel-file/pull/32)). Added cell value validation ([1](https://github.com/catamphetamine/write-excel-file/pull/34)). Fixed handling of empty conditional formatting rules ([1](https://github.com/catamphetamine/write-excel-file/pull/35)). Fixed handling of out-of-bounds `rowSpan` ([1](https://github.com/catamphetamine/write-excel-file/pull/33)).
* [Kjetil Klaussen](https://github.com/bulldetektor) — Suggested an [enhancement](https://gitlab.com/catamphetamine/write-excel-file/-/work_items/121) that reuses built-in formats. Fixed object prototype properties bug ([1](https://gitlab.com/catamphetamine/write-excel-file/-/merge_requests/10)).
* [Daniel Bly](https://gitlab.com/dan672) — Fixed incorrect `t="f"` attribute on formula `<c>`ells ([1](https://gitlab.com/catamphetamine/write-excel-file/-/merge_requests/6))
* [Benjamin Menant](https://github.com/bmenant) — Fixed TypeScript in `/node` export ([1](https://gitlab.com/catamphetamine/write-excel-file/-/merge_requests/9))
* [coding-jj](https://github.com/coding-jj) — Fixed "sticky" rows/columns option bug ([1](https://github.com/catamphetamine/write-excel-file/issues/24)).

## GitHub

On March 9th, 2020, GitHub, Inc. silently [banned](https://medium.com/@catamphetamine/how-github-blocked-me-and-all-my-libraries-c32c61f061d3) my account (erasing all my repos, issues and comments, even in my employer's private repos) without any notice or explanation. Because of that, all source codes had to be promptly moved to GitLab. The [GitHub repo](https://github.com/catamphetamine/write-excel-file) is now only used as a backup (you can star the repo there too), and the primary repo is now the [GitLab one](https://gitlab.com/catamphetamine/write-excel-file). Issues can be reported in any repo.

## License

[MIT](LICENSE)
