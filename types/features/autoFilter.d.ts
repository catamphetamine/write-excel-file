export interface AutoFilterParameters {
	autoFilter?: boolean | AutoFilterOptions;
}

interface AutoFilterOptions {
	row: number;
	columns: [number, number];
}