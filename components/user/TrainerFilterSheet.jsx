'use client';

import {useId, useState} from "react";
import {useQuery} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import BottomSheet from "@/components/app/BottomSheet";
import SheetHandle from "@/components/app/SheetHandle";
import Skeleton from "@/components/app/Skeleton";
import {otherChipColorClassName, selectedChipColorClassName} from "@/components/app/commonClassNames";
import useDebouncedValue from "@/hooks/useDebouncedValue";
import trainersApi from "@/lib/api/trainersApi";
import {FormatTrainerSpecialty, MemberTrainerSpecialties} from "@/enums/types";
import {DEFAULT_TRAINER_SORT, TRAINER_CAREER_RANGE_OPTIONS, TRAINER_SORT_OPTIONS} from "@/lib/util/constants";
import {formatHour, formatNumber, toggleEnumValue} from "@/lib/util/utils";

const allSpecialties = MemberTrainerSpecialties;

const careers = [
    {value: '', label: '전체'},
    ...TRAINER_CAREER_RANGE_OPTIONS,
];

const MIN_HOUR = 6;
const MAX_HOUR = 24;
const HOUR_STEP = 1;

const SLIDER_DELAY = 300;

const defaultSelection = {specialties: [], careerRange: '', startHour: MIN_HOUR, endHour: MAX_HOUR, orderBy: DEFAULT_TRAINER_SORT};

const contentClassName = 'pr-[20.19px] pl-[19.81px]';

const labelClassName = 'font-bold whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const specialtyClassName = 'flex h-[33px] max-w-full cursor-pointer items-center justify-center rounded-[100px] border px-[7px] font-semibold text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const careerClassName = 'flex h-[35px] cursor-pointer items-center justify-center rounded-[12px] px-[8px] text-center font-semibold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const selectedCareerClassName = 'bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';

const otherCareerClassName = 'bg-[var(--prot-color-surface-canvas)] text-[color:var(--prot-color-text-primary)] dark:bg-[var(--prot-dark-background-secondary)] dark:text-[color:var(--prot-dark-text-primary)]';

const rangeClassName = 'pointer-events-none absolute top-0 left-[-10px] h-[20px] w-[calc(100%+20px)] appearance-none bg-transparent '
    + '[&::-webkit-slider-runnable-track]:h-[20px] [&::-webkit-slider-runnable-track]:bg-transparent '
    + '[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:box-border [&::-webkit-slider-thumb]:size-[20px] [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-[var(--prot-shared-cornerradius-20,20px)] [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-solid [&::-webkit-slider-thumb]:border-[var(--prot-color-brand-primary)] [&::-webkit-slider-thumb]:bg-[var(--prot-color-surface-default)] [&::-webkit-slider-thumb]:shadow-[0px_2px_6px_0px_rgba(23,23,23,0.15)] '
    + 'dark:[&::-webkit-slider-thumb]:border-[var(--prot-dark-brand-primary)] dark:[&::-webkit-slider-thumb]:bg-[var(--prot-dark-text-secondary)] dark:[&::-webkit-slider-thumb]:shadow-none '
    + '[&::-moz-range-track]:bg-transparent '
    + '[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:box-border [&::-moz-range-thumb]:size-[20px] [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-[var(--prot-shared-cornerradius-20,20px)] [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-solid [&::-moz-range-thumb]:border-[var(--prot-color-brand-primary)] [&::-moz-range-thumb]:bg-[var(--prot-color-surface-default)] [&::-moz-range-thumb]:shadow-[0px_2px_6px_0px_rgba(23,23,23,0.15)] '
    + 'dark:[&::-moz-range-thumb]:border-[var(--prot-dark-brand-primary)] dark:[&::-moz-range-thumb]:bg-[var(--prot-dark-text-secondary)] dark:[&::-moz-range-thumb]:shadow-none';

const trackClassName = 'absolute top-[8px] h-[4px] rounded-[var(--prot-shared-cornerradius-4,4px)]';

const timeEdgeClassName = 'font-normal whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const getHourRatio = (hour) => (hour - MIN_HOUR) / (MAX_HOUR - MIN_HOUR);

const toSelection = (form) => ({
    specialties: form.specialties,
    careerRange: form.career_range,
    startHour: form.start_hour === '' ? MIN_HOUR : Number(form.start_hour),
    endHour: form.end_hour === '' ? MAX_HOUR : Number(form.end_hour),
    orderBy: form.order_by,
});

const toFilterForm = ({specialties, careerRange, startHour, endHour, orderBy}) => {
    const isAllHours = startHour === MIN_HOUR && endHour === MAX_HOUR;

    return {
        specialties,
        career_range: careerRange,
        start_hour: isAllHours ? '' : String(startHour),
        end_hour: isAllHours ? '' : String(endHour),
        order_by: orderBy,
    };
};

export default function TrainerFilterSheet({isOpen, onClose, form, setForm}) {
    const [selection, setSelection] = useState(() => toSelection(form));
    const [wasOpen, setWasOpen] = useState(isOpen);
    const titleId = useId();

    if (wasOpen !== isOpen) {
        setWasOpen(isOpen);
        if (isOpen) setSelection(toSelection(form));
    }

    const countHourRange = useDebouncedValue(`${selection.startHour}-${selection.endHour}`, SLIDER_DELAY);
    const [countStartHour, countEndHour] = countHourRange.split('-').map(Number);
    const countForm = {...form, ...toFilterForm({...selection, startHour: countStartHour, endHour: countEndHour}), per_page: 1};

    const {data: countData, isPending: isCountPending, isError: isCountError} = useQuery({
        queryKey: ['trainers', countForm],
        queryFn: () => trainersApi.index(countForm).then(res => res.data),
        staleTime: 0,
        enabled: isOpen,
    });

    const changeSelection = (changedValues) => setSelection({...selection, ...changedValues});

    const changeStartHour = (event) => changeSelection({startHour: Math.min(Number(event.target.value), selection.endHour - HOUR_STEP)});
    const changeEndHour = (event) => changeSelection({endHour: Math.max(Number(event.target.value), selection.startHour + HOUR_STEP)});

    const applyFilter = () => {
        setForm(toFilterForm(selection));
        onClose();
    };

    const closeSheet = () => {
        setSelection(toSelection(form));
        onClose();
    };

    return (
        <BottomSheet
            isOpen={isOpen}
            onClose={closeSheet}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName="overflow-y-auto overscroll-contain rounded-tl-[24px] rounded-tr-[24px] bg-[var(--prot-color-surface-default)] pt-[14px] pb-[calc(24.33px+env(safe-area-inset-bottom))] drop-shadow-[0px_-8px_15px_rgba(23,23,23,0.15)] dark:bg-[var(--prot-dark-background-main)] dark:drop-shadow-none"
        >
            <div className="relative flex h-[44px] items-start justify-between border-b-[0.667px] border-[var(--prot-color-supporting-0f172a-alpha-7)] pr-[18.53px] pl-[19.81px] dark:border-[var(--prot-dark-border-default)]">
                <button type="button" onClick={() => setSelection(defaultSelection)} className="relative mt-[13.67px] cursor-pointer font-semibold whitespace-nowrap touch-target text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">초기화</button>
                <h2 id={titleId} className="pointer-events-none absolute inset-x-0 top-[11px] text-center font-extrabold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">필터</h2>
                <button type="button" onClick={applyFilter} className="relative mt-[13.67px] cursor-pointer font-bold whitespace-nowrap touch-target text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]">완료</button>
            </div>

            <SheetHandle onClose={closeSheet} className={`top-0 ${contentClassName}`}/>

            <div className={contentClassName}>
                <h3 className={`mt-[16px] ${labelClassName}`}>전문분야</h3>
                <div className="mt-[8px] flex flex-wrap gap-x-[6px] gap-y-[8px]">
                    {allSpecialties.map(specialty => {
                        const isSelected = selection.specialties.includes(specialty);

                        return (
                            <button key={specialty} type="button" aria-pressed={isSelected} onClick={() => changeSelection({specialties: toggleEnumValue(selection.specialties, specialty, allSpecialties)})} className={`${specialtyClassName} ${isSelected ? selectedChipColorClassName : otherChipColorClassName}`}>
                                <span className="min-w-0 truncate">{FormatTrainerSpecialty[specialty]}</span>
                            </button>
                        );
                    })}
                </div>

                <h3 className={`mt-[28px] ${labelClassName}`}>경력</h3>
                <div className="mt-[8px] grid grid-cols-4 gap-[6px]">
                    {careers.map(career => (
                        <button key={career.value} type="button" aria-pressed={career.value === selection.careerRange} onClick={() => changeSelection({careerRange: career.value})} className={`${careerClassName} ${career.value === selection.careerRange ? selectedCareerClassName : otherCareerClassName}`}>
                            {career.label}
                        </button>
                    ))}
                </div>

                <h3 className={`mt-[28.01px] ${labelClassName}`}>예약 가능 시간</h3>
                <div className="relative mt-[20px] h-[20px]">
                    <div className={`${trackClassName} inset-x-0 bg-[var(--prot-color-surface-canvas)] dark:bg-[var(--prot-dark-background-secondary)]`}/>
                    <div className={`${trackClassName} bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]`} style={{left: `${getHourRatio(selection.startHour) * 100}%`, right: `${(1 - getHourRatio(selection.endHour)) * 100}%`}}/>
                    <input type="range" aria-label="예약 가능 시작 시간" aria-valuetext={formatHour(selection.startHour)} min={MIN_HOUR} max={MAX_HOUR} step={HOUR_STEP} value={selection.startHour} onChange={changeStartHour} className={rangeClassName}/>
                    <input type="range" aria-label="예약 가능 끝 시간" aria-valuetext={formatHour(selection.endHour)} min={MIN_HOUR} max={MAX_HOUR} step={HOUR_STEP} value={selection.endHour} onChange={changeEndHour} className={rangeClassName}/>
                </div>
                <div className="mt-[10px] flex items-start">
                    <span className={timeEdgeClassName}>{formatHour(MIN_HOUR)}</span>
                    <span className="ml-[85.17px] font-bold whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]">{`${formatHour(selection.startHour)} - ${formatHour(selection.endHour)} 선택됨`}</span>
                    <span className={`-mr-[6.63px] ml-auto ${timeEdgeClassName}`}>{formatHour(MAX_HOUR)}</span>
                </div>

                <h3 className={`mt-[25.33px] ${labelClassName}`}>정렬</h3>
                <div role="radiogroup" aria-label="정렬" className="mt-[2.67px]">
                    {TRAINER_SORT_OPTIONS.map(sortOption => (
                        <button key={sortOption.value} type="button" role="radio" aria-checked={sortOption.value === selection.orderBy} onClick={() => changeSelection({orderBy: sortOption.value})} className="flex h-[44.67px] w-full cursor-pointer items-start justify-between gap-[12px] border-b-[0.667px] border-[var(--prot-color-supporting-0f172a-alpha-7)] pt-[11.67px] text-left last:border-b-0 dark:border-[var(--prot-dark-border-default)]">
                            <span className="min-w-0 truncate font-medium text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{sortOption.label}</span>
                            <span className="relative mt-[0.33px] size-[20px] flex-none">
                                <span className="block size-[20px] rounded-[var(--prot-shared-cornerradius-20,20px)] border border-[var(--prot-color-supporting-0f172a-alpha-13)] dark:border-[var(--prot-dark-text-secondary)]"/>
                                {sortOption.value === selection.orderBy && (
                                    <span className="absolute top-[0.33px] left-0 flex size-[20px] items-center justify-center rounded-[var(--prot-shared-cornerradius-20,20px)] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]">
                                        <ThemeImg className="flex-none" src="/images/user-trainers/icon_check.svg" darkSrc="/images/user-trainers/icon_check_dark.svg" width={12} height={12} alt=""/>
                                    </span>
                                )}
                            </span>
                        </button>
                    ))}
                </div>

                <button type="button" onClick={applyFilter} className="mt-[21.32px] flex h-[52px] w-full cursor-pointer items-center justify-center rounded-[100px] bg-[var(--prot-color-brand-primary)] px-[8px] font-semibold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6px_8px_rgba(106,106,106,0.2)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none">
                    <ResultButtonLabel data={countData} isPending={isCountPending} isError={isCountError}/>
                </button>
            </div>
        </BottomSheet>
    );
}

function ResultButtonLabel({data, isPending, isError}) {
    if (isError) return '결과 보기';

    if (isPending) return <Skeleton className="my-[4px] h-[16px] w-[100px] rounded-[4px]"/>;

    return `${formatNumber(data.meta.total)}명 결과 보기`;
}
