'use client';

import {useId} from "react";
import ThemeImg from "@/components/ThemeImg";
import OwnerSelect, {selectChevronClassName, selectGroupClassName} from "@/components/owner/OwnerSelect";
import {adminToolSelectClassName} from "@/components/admin/adminClassNames";

export default function AdminToolSelect({label, value, onChange, options}) {
    const id = useId();

    return (
        <span className={`relative flex min-w-0 flex-none ${selectGroupClassName}`}>
            <OwnerSelect id={id} label={label} isLabelHidden value={value} options={options} onChange={onChange} align="end" className={adminToolSelectClassName}>
                <span className="grid min-w-0 grid-cols-[minmax(0,1fr)]">
                    {options.map(option => (
                        <span key={option.value} className={`col-start-1 row-start-1 truncate ${option.value === value ? '' : 'invisible'}`}>{option.label}</span>
                    ))}
                </span>
            </OwnerSelect>
            <ThemeImg className={`pointer-events-none absolute top-[11px] right-[15.5px] size-[14px] ${selectChevronClassName}`} src="/images/owner-common/icon_chevron_down.svg" darkSrc="/images/owner-common/icon_chevron_down_dark.svg" width={14} height={14} alt=""/>
        </span>
    );
}
