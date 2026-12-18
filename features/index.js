export { default as meta } from '../modules/xlsx/features/meta.js'
export { default as headerFooter } from '../modules/xlsx/features/headerFooter.js'

// The following per-sheet features could also be `import`ed on demand
// rather than being included in the bundle by default.
// This would slightly reduce the bundle size for those who don't need those features.
//
// export { default as autoFilter } from '../modules/xlsx/features/autoFilter.js'
// export { default as images } from '../modules/xlsx/features/images.js'
// export { default as conditionalFormatting } from '../modules/xlsx/features/conditionalFormatting.js'