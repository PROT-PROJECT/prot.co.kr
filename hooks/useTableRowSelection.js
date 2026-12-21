import {useState} from "react";

export default function useTableRowSelection(rows, resetKey) {
    const [selection, setSelection] = useState({resetKey, ids: []});

    if (selection.resetKey !== resetKey) setSelection({resetKey, ids: []});

    const rowIds = rows === null ? [] : rows.map(row => row.id);
    const selectedIds = selection.resetKey === resetKey ? selection.ids.filter(id => rowIds.includes(id)) : [];
    const selectedRows = rows === null ? [] : rows.filter(row => selectedIds.includes(row.id));
    const hasRows = rowIds.length > 0;

    let allCheckedState = false;
    if (hasRows && selectedIds.length === rowIds.length) allCheckedState = true;
    else if (selectedIds.length > 0) allCheckedState = 'mixed';

    const isSelected = id => selectedIds.includes(id);

    const toggle = id => setSelection({resetKey, ids: isSelected(id) ? selectedIds.filter(selectedId => selectedId !== id) : [...selectedIds, id]});

    const toggleAll = () => setSelection({resetKey, ids: allCheckedState === true ? [] : rowIds});

    const clear = () => setSelection({resetKey, ids: []});

    return {selectedIds, selectedRows, hasRows, allCheckedState, isSelected, toggle, toggleAll, clear};
}
