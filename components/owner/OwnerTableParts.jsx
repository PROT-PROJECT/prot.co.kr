import {borderColorClassName, tableCheckboxCheckedClassName, tableCheckboxClassName, tableCheckboxUncheckedClassName} from "@/components/owner/ownerClassNames";

// 고르기 칸이 있는 대표 웹 표(회원 관리 1:2556, 트레이너 관리 1:2972)가 같이 쓰는 표 머리 줄과 행 고르기 칸
// 고르기 칸은 Figma 에 꺼진 모습(PROT / Checkbox 와 다른 16px 네모)만 있어, 켜진 모습과 일부 선택 모습은 시안 A(브랜드 색 바탕에 흰 체크)로 그린다 (사용자 결정 12-10)
// 고른 행은 쓰는 쪽이 useTableRowSelection 으로 들고 있는다. 칸 자리(grid 열)와 머리 칸 글자는 표마다 달라 쓰는 쪽이 정한다

// 고르기 칸. checkedState: true, false, 'mixed'(일부 선택, 전체 고르기 칸에서만)
function TableCheckbox({label, checkedState, onToggle, isDisabled = false, className}) {
    const isChecked = checkedState !== false;

    return (
        <button
            type="button"
            role="checkbox"
            aria-checked={checkedState}
            aria-label={label}
            disabled={isDisabled}
            onClick={onToggle}
            className={`relative ${tableCheckboxClassName} ${isChecked ? tableCheckboxCheckedClassName : tableCheckboxUncheckedClassName} ${className}`}
        >
            {/* 흰 체크(일부 선택은 흰 가로줄). 처음 고를 때 그림 파일을 받는 동안 빈 붉은 네모가 보이지 않게 그림을 코드로 그린다
                테두리까지 덮는 16px 이라 테두리 두께만큼 바깥으로 둔다. 선은 로그인 상태 유지 체크(owner-auth/icon_check.svg)와 같다 */}
            {isChecked && (
                <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="#ffffff" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round" className="absolute -top-px -left-px size-[16px]">
                    <path d={checkedState === 'mixed' ? 'M4 8H12' : 'M3.33333 8L6 10.6667L12.6667 4'}/>
                </svg>
            )}
        </button>
    );
}

// 표 머리 줄. 높이 48px 이고 Figma 머리 아래 선은 고르기 칸 오른쪽(35.48px)부터 그려져 있다
// columnsClassName: 표 칸 자리 (grid 열), selectAllLabel: 전체 고르기 칸 이름, allCheckedState: 전체 고르기 칸 상태 (true, false, 'mixed')
// onToggleAll: 전체 고르기 칸을 누를 때, isSelectAllDisabled: 고를 행이 없을 때(받기 전, 빈 목록), children: 고르기 칸 뒤의 머리 칸
export function OwnerTableHeadRow({columnsClassName, selectAllLabel, allCheckedState, onToggleAll, isSelectAllDisabled, children}) {
    return (
        <div role="row" className={`relative h-[48px] items-start ${columnsClassName}`}>
            <span aria-hidden="true" className={`absolute right-0 bottom-0 left-[35.48px] border-b-[0.667px] ${borderColorClassName}`}/>
            <span role="columnheader" className="pl-[18.48px]">
                <TableCheckbox label={selectAllLabel} checkedState={allCheckedState} onToggle={onToggleAll} isDisabled={isSelectAllDisabled} className="mt-[14px]"/>
            </span>
            {children}
        </div>
    );
}

// 행 첫 칸의 고르기 칸. 행 위에서 21.33px 에 있다
// label: 고르기 칸 이름, isChecked: 고른 행인지, onToggle: 누를 때
export function OwnerRowCheckbox({label, isChecked, onToggle}) {
    return (
        <span role="cell" className="pl-[17.48px]">
            <TableCheckbox label={label} checkedState={isChecked} onToggle={onToggle} className="mt-[21.33px]"/>
        </span>
    );
}
