exports = module.exports = require('../commonjs/export/writeXlsxFileUniversalSingleThread.js').default
exports['default'] = require('../commonjs/export/writeXlsxFileUniversalSingleThread.js').default

// `getSheetData()` export was renamed to `mapObjectsToDataRows()`
exports.getSheetData = require('../commonjs/mapObjectsToDataRows/mapObjectsToDataRows.js').default
exports.mapObjectsToDataRows = require('../commonjs/mapObjectsToDataRows/mapObjectsToDataRows.js').default