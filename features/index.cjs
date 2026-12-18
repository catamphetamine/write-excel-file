exports.meta = require('../commonjs/xlsx/features/meta.js').default
exports.printedPageHeaderFooter = require('../commonjs/xlsx/features/printedPageHeaderFooter.js').default

// The following per-sheet features could also be `import`ed on demand
// rather than being included in the bundle by default.
// This would slightly reduce the bundle size for those who don't need those features.
//
// exports.autoFilter = require('../commonjs/xlsx/features/autoFilter.js').default
// exports.images = require('../commonjs/xlsx/features/images.js').default
// exports.conditionalFormatting = require('../commonjs/xlsx/features/conditionalFormatting.js').default