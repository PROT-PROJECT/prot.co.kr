'use client';

import {useId} from "react";
import ThemeImg from "@/components/ThemeImg";
import OwnerSelect, {selectChevronClassName, selectGroupClassName} from "@/components/owner/OwnerSelect";
import {adminToolSelectClassName} from "@/components/admin/adminClassNames";

// 관리자 목록 툴바의 셀렉트박스 (센터 전체, 정렬). 시안 A 의 셀렉트박스 모양이고, 누르면 대표 웹과 같은 고르는 목록(OwnerSelect)을 칸 오른쪽 끝에 맞춰 펼친다
// 칸 폭은 브라우저 기본 목록처럼 가장 긴 항목에 맞춰(최대 200px) 다른 값을 골라도 툴바의 다른 버튼이 움직이지 않는다. 항목 글자를 모두 같은 칸에 겹쳐 두고 고른 글자만 보인다
// label: 칸 이름 (화면에 보이지 않고 읽기 도구가 읽는다), value, onChange: 고른 값 (value 를 넘긴다), options: [{value, label}]
export default function AdminToolSelect({label, value, onChange, options, className = adminToolSelectClassName, chevronClassName = 'right-[15.5px] size-[14px]'}) {
    const id = useId();

    return (
        <span className={`relative flex min-w-0 flex-none ${selectGroupClassName}`}>
            <OwnerSelect id={id} label={label} isLabelHidden value={value} options={options} onChange={onChange} align="end" className={className}>
                {/* 센터 목록은 따로 받아서, 주소의 센터가 목록보다 먼저 정해지면 받는 동안 보이는 글자가 없다 */}
                <span className="grid min-w-0 grid-cols-[minmax(0,1fr)]">
                    {options.map(option => (
                        <span key={option.value} className={`col-start-1 row-start-1 truncate ${option.value === value ? '' : 'invisible'}`}>{option.label}</span>
                    ))}
                </span>
            </OwnerSelect>
            <ThemeImg className={`pointer-events-none absolute top-1/2 -translate-y-1/2 ${chevronClassName} ${selectChevronClassName}`} src="/images/owner-common/icon_chevron_down.svg" darkSrc="/images/owner-common/icon_chevron_down_dark.svg" width={14} height={14} alt=""/>
        </span>
    );
}
