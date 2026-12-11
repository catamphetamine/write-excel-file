export interface ReturnType {
	toArrayBuffer(): Promise<ArrayBuffer>;
	toBlob(): Promise<Blob>;
	toFile(fileName: string): Promise<void>;
}