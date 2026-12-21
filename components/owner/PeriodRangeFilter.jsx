'use client';

import {useCallback, useId, useRef, useState} from "react";
import Skeleton from "@/components/app/Skeleton";
import PeriodCalendar from "@/components/owner/PeriodCalendar";
import {DateRangeButtonContent, PeriodListButtonContent, dateRangeButtonClassName, periodListButtonClassName} from "@/components/owner/PeriodFilter";
import {rowMenuDividerClassName, rowMenuItemBaseClassName, rowMenuPanelClassName} from "@/components/owner/OwnerRowMenu";
import {labelSmallClassName, primaryTextClassName} from "@/components/owner/ownerClassNames";
import useDismissOnOutside from "@/hooks/useDismissOnOutside";
import {addDays, addMonths, formatDate, isDateText} from "@/lib/util/utils";

export const customPeriodKey = 'custom';

const periodPresets = {
    all: {label: '전체', getRange: () => null},
    this_month: {label: '이번 달', getRange: today => ({started_at: `${today.slice(0, 7)}-01`, ended_at: today})},
    last_month: {label: '지난달', getRange: today => ({started_at: `${addMonths(today.slice(0, 7), -1)}-01`, ended_at: addDays(`${today.slice(0, 7)}-01`, -1)})},
    last_7_days: {label: '최근 7일', getRange: today => ({started_at: addDays(today, -6), ended_at: today})},
    last_30_days: {label: '최근 30일', getRange: today => ({started_at: addDays(today, -29), ended_at: today})},
};

export const getInitialPeriodForm = presetKeys => ({period: presetKeys[0], started_at: '', ended_at: ''});

export const getSelectedPeriod = (form, today, presetKeys) => {
    const isCustomRange = form.period === customPeriodKey && isDateText(form.started_at) && isDateText(form.ended_at) && form.started_at <= form.ended_at;
    if (isCustomRange) return {key: customPeriodKey, label: '직접 설정', range: {started_at: form.started_at, ended_at: form.ended_at}};

    const presetKey = presetKeys.includes(form.period) ? form.period : presetKeys[0];
    const preset = periodPresets[presetKey];

    return {key: presetKey, label: preset.label, range: preset.getRange(today)};
};

export const formatPeriodRange = range => (range === null ? '전체 기간' : `${formatDate(range.started_at, '.')} - ${formatDate(range.ended_at, '.')}`);

export const formatShortPeriodRange = (range) => {
    const endedAtLabel = formatDate(range.ended_at, '.');
    const isSameYear = range.started_at.slice(0, 4) === range.ended_at.slice(0, 4);

    return `${formatDate(range.started_at, '.')} - ${isSameYear ? endedAtLabel.slice(5) : endedAtLabel}`;
};

const menuItemClassName = `block w-full text-left ${rowMenuItemBaseClassName} ${labelSmallClassName}`;
const selectedMenuItemClassName = 'text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-brand-primary)]';

const popoverPositionClassName = 'absolute top-[calc(100%+4px)] right-0';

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

export function PeriodPicker({presetKeys = [], selectedPeriod, today, onChange, dateButton = null, listButton = null, className = ''}) {
    const [openedPopover, setOpenedPopover] = useState(null);
    const wrapperRef = useRef(null);
    const dateButtonRef = useRef(null);
    const listButtonRef = useRef(null);
    const calendarId = useId();
    const listId = useId();
    const close = useCallback(() => setOpenedPopover(null), []);
    const calendarButtonRef = dateButton === null ? listButtonRef : dateButtonRef;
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
