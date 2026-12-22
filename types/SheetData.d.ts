import type { CellStyleProperties } from './CellStyleProperties.d.js'

// Some users have requested exporting `Value` type.
// https://gitlab.com/catamphetamine/write-excel-file/-/issues/30
export type Value =
	| string
	| number
	| boolean
	| Date

type Type =
	| StringConstructor
	| NumberConstructor
	| BooleanConstructor
	| DateConstructor
	// `type: 'Formula'` is deprecated. Use `formula: string` property instead.
	// This is because a formula could return a value of any `type`: string, number, boolean.
	| 'Formula'

// When there's a property whose value is `String` or `Number`, in TypeScript
// it should be defined `type: StringConstructor` or `type: NumberConstructor`.
// https://gitlab.com/catamphetamine/write-excel-file/-/issues/4#note_715204034
// https://www.typescriptlang.org/docs/handbook/2/conditional-types.html
export type TypeForValue<Value> =
	Value extends string
		// `type: 'Formula'` is deprecated. Use `formula: string` property instead.
		? StringConstructor | 'Formula'
		: Value extends number
			? NumberConstructor
			: Value extends boolean
				? BooleanConstructor
				: Value extends Date
					? DateConstructor
					: never;

export interface CellProperties extends CellStyleProperties {
	// Data output format (for numbers or dates or strings).
	format?: string;
	// Formula that is used to calculate the cell value.
	formula?: string;
}

interface CellValueAndTypeForValueType<Value> {
	// Cell value.
	value?: Value;
	// Cell value type.
	type?: TypeForValue<Value>;
}

interface CellObjectForValueType<Value> extends CellValueAndTypeForValueType<Value>, CellProperties {}

export type CellObject =
	| CellObjectForValueType<string>
	| CellObjectForValueType<number>
	| CellObjectForValueType<boolean>
	| CellObjectForValueType<Date>

export type Cell = CellObject | Value | null | undefined
export type Row = Cell[]

// `SheetData` type is deprecated because just use `Row[]` type instead.
export type SheetData = Row[]