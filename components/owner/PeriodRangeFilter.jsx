'use client';

import {useCallback, useId, useRef, useState} from "react";
import Skeleton from "@/components/app/Skeleton";
import PeriodCalendar from "@/components/owner/PeriodCalendar";
import {DateRangeButtonContent, PeriodListButtonContent, dateRangeButtonClassName, periodListButtonClassName} from "@/components/owner/PeriodFilter";
import {rowMenuDividerClassName, rowMenuItemBaseClassName, rowMenuPanelClassName} from "@/components/owner/OwnerRowMenu";
import {labelSmallClassName, primaryTextClassName} from "@/components/owner/ownerClassNames";
import useDismissOnOutside from "@/hooks/useDismissOnOutside";
import {addDays, addMonths, formatDate, isDateText} from "@/lib/util/utils";

// 대표 웹 기간 고르기. 기간 목록(메뉴)과 기간 선택 달력(PeriodCalendar)을 버튼 아래에 펼친다
// Figma 에 기간 목록과 기간을 고르는 달력이 없어서 정했다 (대표-4, 사용자 지시 12-10)
//   기간 목록: 행 메뉴(PROT / Menu)와 같은 상자를 버튼 아래 4px 에 버튼 오른쪽 끝을 맞춰 펼친다. 화면마다 정한 기간 이름과 직접 설정이고 고른 기간은 붉은 글자다
//   기간 버튼과 목록의 직접 설정: 같은 자리에 기간 선택 달력을 펼친다
// 쓰는 곳
//   대시보드 KPI, 회원 상담 신청 내역: 기간 버튼과 기간 목록 버튼 두 개 (PeriodRangeFilter)
//   결제 내역 숫자 카드: 기간 버튼 하나, 결제 내역 표: 기간 목록 버튼 하나 (PeriodPicker 에 버튼 모양을 넘긴다)
// 메뉴와 달력은 바깥을 누르거나 Esc, 안드로이드 기기 뒤로가기로 닫는다 (useDismissOnOutside)

export const customPeriodKey = 'custom';

// 기간 목록에 둘 수 있는 기간. 최근 7일, 30일은 오늘을 넣어 센다. 지난달은 지난달 1일 ~ 말일이다. 전체는 기간으로 거르지 않는다(range null)
const periodPresets = {
    all: {label: '전체', getRange: () => null},
    this_month: {label: '이번 달', getRange: today => ({started_at: `${today.slice(0, 7)}-01`, ended_at: today})},
    last_month: {label: '지난달', getRange: today => ({started_at: `${addMonths(today.slice(0, 7), -1)}-01`, ended_at: addDays(`${today.slice(0, 7)}-01`, -1)})},
    last_7_days: {label: '최근 7일', getRange: today => ({started_at: addDays(today, -6), ended_at: today})},
    last_30_days: {label: '최근 30일', getRange: today => ({started_at: addDays(today, -29), ended_at: today})},
};

// 주소에 두는 기간 값의 처음 값. presetKeys: 그 화면의 기간 목록 (첫 값이 처음 값)
// 기간 목록은 오늘을 기준으로 다시 세도록 이름(?period=)만 두고, 직접 설정만 날짜(?started_at=, ?ended_at=)를 둔다
export const getInitialPeriodForm = presetKeys => ({period: presetKeys[0], started_at: '', ended_at: ''});

// 주소의 기간 값으로 정한 기간 {key, label, range: {started_at, ended_at} 또는 전체면 null}. today: 한국 날짜 오늘 'YYYY-MM-DD'
// 주소를 손으로 고쳐 기간 이름이 그 화면 목록에 없거나 직접 설정 날짜가 날짜가 아니거나 앞뒤가 바뀌었으면 목록의 첫 기간이다
export const getSelectedPeriod = (form, today, presetKeys) => {
    const isCustomRange = form.period === customPeriodKey && isDateText(form.started_at) && isDateText(form.ended_at) && form.started_at <= form.ended_at;
    if (isCustomRange) return {key: customPeriodKey, label: '직접 설정', range: {started_at: form.started_at, ended_at: form.ended_at}};

    const presetKey = presetKeys.includes(form.period) ? form.period : presetKeys[0];
    const preset = periodPresets[presetKey];

    return {key: presetKey, label: preset.label, range: preset.getRange(today)};
};

// 기간 버튼 글자 '2026.12.01 - 2026.12.10'. 전체면 '전체 기간'
export const formatPeriodRange = range => (range === null ? '전체 기간' : `${formatDate(range.started_at, '.')} - ${formatDate(range.ended_at, '.')}`);

// 결제 내역 기간 글자 '2026.05.01 - 05.20'. 끝 날짜는 연도를 빼고, 해를 넘는 기간만 끝 날짜에도 연도를 쓴다 '2025.12.20 - 2026.01.05'
export const formatShortPeriodRange = (range) => {
    const endedAtLabel = formatDate(range.ended_at, '.');
    const isSameYear = range.started_at.slice(0, 4) === range.ended_at.slice(0, 4);

    return `${formatDate(range.started_at, '.')} - ${isSameYear ? endedAtLabel.slice(5) : endedAtLabel}`;
};

// 메뉴 항목. 글자는 행 메뉴 항목(Label small)과 같고, 고른 기간만 붉은 글자다
const menuItemClassName = `block w-full text-left ${rowMenuItemBaseClassName} ${labelSmallClassName}`;
const selectedMenuItemClassName = 'text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-brand-primary)]';

// 펼친 메뉴, 달력 자리. 버튼 아래 4px 에 오른쪽 끝을 맞춘다
const popoverPositionClassName = 'absolute top-[calc(100%+4px)] right-0';

// 기간 버튼과 기간 목록 버튼 두 개 (Figma PROT / Date Picker, PROT / Controls Kind=Select period)
// presetKeys: 기간 목록, selectedPeriod: getSelectedPeriod 로 정한 기간, today: 한국 날짜 오늘 'YYYY-MM-DD'
// onChange: 주소에 둘 기간 값 {period, started_at, ended_at} 을 받는다, className: 버튼 줄 자리
export default function PeriodRangeFilter({presetKeys, selectedPeriod, today, onChange, className = ''}) {
    const dateRangeLabel = formatPeriodRange(selectedPeriod.range);

    return (
        <PeriodPicker
            presetKeys={presetKeys}
            selectedPeriod={selectedPeriod}
            today={today}
            onChange={onChange}
            dateButton={{label: selectedPeriod.range === null ? dateRangeLabel : `기간 ${dateRangeLabel}`, className: dateRangeButtonClassName, content: <DateRangeButtonContent dateRangeLabel={dateRangeLabel}/>}}
            listButton={{label: `기간 목록 ${selectedPeriod.label}`, className: periodListButtonClassName, content: <PeriodListButtonContent periodLabel={selectedPeriod.label}/>}}
            className={className}
        />
    );
}

// 주소를 읽기 전 모습. 기간 버튼 두 개의 글자 자리에 스켈레톤을 둔다
// periodLabelWidthClassName: 기간 목록 버튼 글자 자리 폭. 버튼이 바뀔 때 옆으로 밀리지 않게 그 화면 처음 기간 이름의 폭으로 준다 (기본은 '이번 달')
export function PeriodRangeFilterSkeleton({className = '', periodLabelWidthClassName = 'w-[40px]'}) {
    return (
        <div className={`flex ${className}`}>
            <div className="flex items-center gap-[8px]">
                <span className={dateRangeButtonClassName}><DateRangeButtonContent dateRangeLabel={null}/></span>
                <span className={periodListButtonClassName}><PeriodListButtonContent periodLabel={<Skeleton as="span" className={`block h-[12px] rounded-[4px] ${periodLabelWidthClassName}`}/>}/></span>
            </div>
        </div>
    );
}

// 기간 버튼과 기간 목록 버튼 가운데 화면에 있는 것을 그리고, 누르면 달력이나 기간 목록을 펼친다
// dateButton, listButton: 버튼 {label: 읽어 주는 이름, className, content: 안쪽}. 없는 버튼은 넘기지 않는다
// presetKeys: 기간 목록 (목록 버튼이 있을 때만)
export function PeriodPicker({presetKeys = [], selectedPeriod, today, onChange, dateButton = null, listButton = null, className = ''}) {
    // 펼친 것. 'calendar', 'list' 또는 null
    const [openedPopover, setOpenedPopover] = useState(null);
    const wrapperRef = useRef(null);
    const dateButtonRef = useRef(null);
    const listButtonRef = useRef(null);
    const calendarId = useId();
    const listId = useId();
    const close = useCallback(() => setOpenedPopover(null), []);
    // 달력을 닫으면 초점을 돌릴 버튼. 목록의 직접 설정으로 연 달력도 기간 버튼 아래에 붙어 기간 버튼으로 돌리고,
    // 기간 버튼이 없으면(결제 내역 표) 목록 버튼으로 돌린다
    const calendarButtonRef = dateButton === null ? listButtonRef : dateButtonRef;
    // Esc 로 닫으면 펼친 것을 연 버튼으로 초점을 돌린다
    useDismissOnOutside(openedPopover !== null, close, wrapperRef, openedPopover === 'list' ? listButtonRef : calendarButtonRef);

    const toggle = popover => setOpenedPopover(openedPopover === popover ? null : popover);

    const selectPreset = presetKey => {
        close();
        listButtonRef.current.focus();
        onChange({period: presetKey, started_at: '', ended_at: ''});
    };

    const applyRange = range => {
        close();
        calendarButtonRef.current.focus();
        onChange({period: customPeriodKey, ...range});
    };

    return (
        <div className={`flex ${className}`}>
            <div ref={wrapperRef} className="relative flex items-center gap-[8px]">
                {dateButton !== null && (
                    <button
                        ref={dateButtonRef}
                        type="button"
                        aria-label={dateButton.label}
                        aria-haspopup="dialog"
                        aria-expanded={openedPopover === 'calendar'}
                        aria-controls={openedPopover === 'calendar' ? calendarId : undefined}
                        onClick={() => toggle('calendar')}
                        className={dateButton.className}
                    >
                        {dateButton.content}
                    </button>
                )}
                {listButton !== null && (
                    <button
                        ref={listButtonRef}
                        type="button"
                        aria-label={listButton.label}
                        aria-haspopup="menu"
                        aria-expanded={openedPopover === 'list'}
                        aria-controls={openedPopover === 'list' ? listId : undefined}
                        onClick={() => toggle('list')}
                        className={listButton.className}
                    >
                        {listButton.content}
                    </button>
                )}

                {openedPopover === 'list' && (
                    <div id={listId} role="menu" aria-label="기간 목록" className={`${popoverPositionClassName} w-max ${rowMenuPanelClassName}`}>
                        {presetKeys.map(presetKey => {
                            const isSelected = presetKey === selectedPeriod.key;

                            return (
                                <button
                                    key={presetKey}
                                    type="button"
                                    role="menuitemradio"
                                    aria-checked={isSelected}
                                    onClick={() => selectPreset(presetKey)}
                                    className={`${menuItemClassName} ${isSelected ? selectedMenuItemClassName : primaryTextClassName}`}
                                >
                                    {periodPresets[presetKey].label}
                                </button>
                            );
                        })}
                        {/* 직접 설정은 기간을 바로 바꾸지 않고 달력을 펼치는 항목이라 구분선으로 나눈다 */}
                        <button
                            type="button"
                            role="menuitemradio"
                            aria-checked={selectedPeriod.key === customPeriodKey}
                            aria-haspopup="dialog"
                            onClick={() => setOpenedPopover('calendar')}
                            className={`pt-[8px] ${rowMenuDividerClassName} ${menuItemClassName} ${selectedPeriod.key === customPeriodKey ? selectedMenuItemClassName : primaryTextClassName}`}
                        >
                            직접 설정
                        </button>
                    </div>
                )}

                {openedPopover === 'calendar' && (
                    <PeriodCalendar
                        id={calendarId}
                        appliedRange={selectedPeriod.range}
                        today={today}
                        onApply={applyRange}
                        className={`${popoverPositionClassName} z-20`}
                    />
                )}
            </div>
        </div>
    );
}
