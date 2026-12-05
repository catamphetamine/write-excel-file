export interface ReturnType {
	toArrayBuffer: () => Promise<ArrayBuffer>;
	toBlob: () => Promise<Blob>;
}