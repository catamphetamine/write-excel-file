import type { Cell, TypeForValue } from './SheetData.d.js'
import type { SheetOptionsColumn } from './SheetOptions.d.js'

// Some users have requested exporting `Column` type.
// https://gitlab.com/catamphetamine/write-excel-file/-/issues/30
export type Column<Object> =
	| ColumnWithCellProperty<Object>
	| ColumnWithValueAndTypeProperties<Object>

interface ColumnBase extends SheetOptionsColumn {
	// Column header cell.
	header?: Cell;
}

interface ColumnWithCellProperty<Object> extends ColumnBase {
	// Column non-header cell.
	cell: (object: Object, objectIndex: number) => Cell;
}

type ColumnWithValueAndTypeProperties<Object> = ColumnBase & CellValueAndType<Object>

export type CellValueAndType<Object> =
	| CellValueAndTypeForValueType<Object, string>
	| CellValueAndTypeForValueType<Object, number>
	| CellValueAndTypeForValueType<Object, boolean>
	| CellValueAndTypeForValueType<Object, Date>

interface CellValueAndTypeForValueType<Object, Value> {
	// Cell value getter.
	value: (object: Object, objectIndex: number) => Value;
	// Cell value type.
	type?: TypeForValue<Value>;
}
