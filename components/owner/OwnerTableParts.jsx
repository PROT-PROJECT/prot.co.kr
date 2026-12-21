import {borderColorClassName, tableCheckboxCheckedClassName, tableCheckboxClassName, tableCheckboxUncheckedClassName} from "@/components/owner/ownerClassNames";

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
            {isChecked && (
                <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="#ffffff" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round" className="absolute -top-px -left-px size-[16px]">
                    <path d={checkedState === 'mixed' ? 'M4 8H12' : 'M3.33333 8L6 10.6667L12.6667 4'}/>
                </svg>
            )}
        </button>
    );
}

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

export function OwnerRowCheckbox({label, isChecked, onToggle}) {
    return (
        <span role="cell" className="pl-[17.48px]">
            <TableCheckbox label={label} checkedState={isChecked} onToggle={onToggle} className="mt-[21.33px]"/>
        </span>
    );
}
