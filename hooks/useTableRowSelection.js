import {useState} from "react";

// 표 행 고르기 (대표 웹 회원 관리, 트레이너 관리 표). 지금 페이지에 보이는 행 가운데 고른 행과 전체 고르기 칸 상태를 돌려준다
// rows: 지금 페이지 행 (받기 전, 새로 받는 동안은 null), resetKey: 이 값이 바뀌면(탭, 검색어, 페이지) 고른 행을 비운다
// 지운 행처럼 다시 받은 목록에 없는 행은 고른 행에서 빠진다
export default function useTableRowSelection(rows, resetKey) {
    const [selection, setSelection] = useState({resetKey, ids: []});

    // 조건이 바뀌면 그리는 중에 바로 비운다 (이전 값에 맞춰 state 를 고치는 React 방식). 보이는 값만 비우면 이전 조건으로 돌아왔을 때 예전 선택이 다시 살아난다
    if (selection.resetKey !== resetKey) setSelection({resetKey, ids: []});

    const rowIds = rows === null ? [] : rows.map(row => row.id);
    const selectedIds = selection.resetKey === resetKey ? selection.ids.filter(id => rowIds.includes(id)) : [];
    const selectedRows = rows === null ? [] : rows.filter(row => selectedIds.includes(row.id));
    // 고를 행이 있는지. 받기 전, 새로 받는 동안, 빈 목록이면 전체 고르기 칸을 누를 수 없다
    const hasRows = rowIds.length > 0;

    // 전체 고르기 칸: 모두 고르면 true, 일부만 고르면 'mixed', 하나도 고르지 않으면 false
    let allCheckedState = false;
    if (hasRows && selectedIds.length === rowIds.length) allCheckedState = true;
    else if (selectedIds.length > 0) allCheckedState = 'mixed';

    const isSelected = id => selectedIds.includes(id);

    const toggle = id => setSelection({resetKey, ids: isSelected(id) ? selectedIds.filter(selectedId => selectedId !== id) : [...selectedIds, id]});

    // 모두 고른 상태면 모두 풀고, 아니면 지금 페이지 행을 모두 고른다
    const toggleAll = () => setSelection({resetKey, ids: allCheckedState === true ? [] : rowIds});

    const clear = () => setSelection({resetKey, ids: []});

    return {selectedIds, selectedRows, hasRows, allCheckedState, isSelected, toggle, toggleAll, clear};
}
