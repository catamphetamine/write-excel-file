// There're currenty two different implementations of `zipToStream()` function:
// * One uses `fflate` which reimplements `.zip` compression in pure javascript.
// * Another uses `archiver` which uses Node.js's "native" module `zlib` which is written in C.
//
// To run the benchmark:
//
// ```
// npm run test:benchmark-zipToStream
// ```
//
// The benchmark shows that `archiver` is 4x faster than `fflate`
// when using `fflate` with a "synchronous" `ZipDeflate` compressor.
//
// It also shows that `archiver` is 2x faster than `fflate`
// when using `fflate` with an "asynchronous" `AsyncZipDeflate` compressor.
//
// And it also shows that `archiver` is ~10% faster than `fflate`
// when using `fflate` with Node.js's native "zlib" compressor.
//
// Compression-wise, the recommended settings on the internet are:
// * Level: `5`
// * Threshold: `2048` bytes
//
// https://medium.com/@Nexumo_/the-node-compression-settings-that-melt-your-cpu-5cb08e8af683
//
export { default as default } from './zipToStream.archiver.js';