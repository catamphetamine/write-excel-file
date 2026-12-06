// Tells if the `columns` expect a kind of input that is an array of JSON objects
// rather than "2D array" sheet data.
export default function isColumnsForMapping(columns) {
  return columns && columns.some(column => typeof (column.cell || column.value) === 'function')
}
