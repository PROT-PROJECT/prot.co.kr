'use client';

import {useEffect, useId, useState} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import BottomSheet from "@/components/app/BottomSheet";
import SheetHandle from "@/components/app/SheetHandle";
import AppSelect from "@/components/app/AppSelect";
import {disabledPrimaryButtonClassName, labelClassName, primaryButtonClassName, secondaryButtonClassName} from "@/components/app/commonClassNames";
import {nativePickerClassName} from "@/components/app/inputClassNames";
import {cardClassName} from "@/components/trainer/trainerClassNames";
import SwitchTrack from "@/components/app/SwitchTrack";
import trainerAvailabilitiesApi from "@/lib/api/trainer/trainerAvailabilitiesApi";
import {AvailabilityRepeat, FormatAvailabilityRepeat, FormatWeekday, WeekdayDays} from "@/enums/types";
import {formatDate, formatMinutesOfDay, formatMonthDay, toSelectOptions} from "@/lib/util/utils";

const repeats = [AvailabilityRepeat.THIS_WEEK, AvailabilityRepeat.BIWEEKLY, AvailabilityRepeat.WEEKLY].map(repeatType => ({key: repeatType, label: FormatAvailabilityRepeat[repeatType]}));

const toTimeOption = minutes => ({value: formatMinutesOfDay(minutes), label: formatMinutesOfDay(minutes)});

const startTimeOptions = Array.from({length: 48}, (_, index) => toTimeOption(index * 30));

const endTimeOptions = Array.from({length: 48}, (_, index) => toTimeOption((index + 1) * 30));

const slotOptions = [30, 40, 50, 60, 90, 120].map(minutes => ({value: minutes, label: `${minutes}분`}));

const dayOptions = toSelectOptions(WeekdayDays, FormatWeekday);

const initialSlotMinutes = 60;

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const timeInputClassName = `flex h-[38px] min-w-0 flex-1 cursor-pointer items-center rounded-[var(--prot-shared-cornerradius-17-16788101196289,17.168px)] border-[1.717px] border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] px-[12px] text-left font-semibold ${bodySmallClassName} text-[color:var(--prot-color-text-muted-contrast)] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]`;

const repeatClassName = 'flex h-[43px] min-w-0 cursor-pointer items-center justify-center rounded-[12px] border px-[8px] text-center font-semibold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const selectedRepeatClassName = 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';

const otherRepeatClassName = `border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] ${primaryTextClassName}`;

const settingRowClassName = 'flex w-full cursor-pointer items-center gap-[var(--prot-shared-itemspacing-10,10px)] px-[var(--prot-shared-paddingleft-16,16px)] pt-[var(--prot-shared-paddingtop-14,14px)] pb-[var(--prot-shared-paddingbottom-14,14px)] text-left';

const initialRepeatKey = AvailabilityRepeat.WEEKLY;

function SettingRowContent({label, value}) {
    return (
        <>
            <span className={`min-w-0 flex-1 truncate font-semibold ${bodySmallClassName} ${secondaryTextClassName}`}>{label}</span>
            <span className={`min-w-0 truncate font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{value}</span>
            <ThemeImg className="flex-none" src="/images/app-common/icon_chevron_right.svg" darkSrc="/images/app-common/icon_chevron_right_dark.svg" width={18} height={18} alt=""/>
        </>
    );
}

export default function AvailabilitySheet({isOpen, onClose, onSubmit}) {
    const queryClient = useQueryClient();
    const [day, setDay] = useState(null);
    const [startTime, setStartTime] = useState(null);
    const [endTime, setEndTime] = useState(null);
    const [repeatKey, setRepeatKey] = useState(initialRepeatKey);
    const [slotMinutes, setSlotMinutes] = useState(initialSlotMinutes);
    const [endedOn, setEndedOn] = useState(null);
    const [isNotifyEnabled, setIsNotifyEnabled] = useState(true);
    const [wasOpen, setWasOpen] = useState(isOpen);

    const registerMutation = useMutation({
        mutationFn: () => trainerAvailabilitiesApi.store({
            day,
            start_time: startTime,
            end_time: endTime,
            repeat_type: repeatKey,
            slot_minutes: slotMinutes,
            ended_on: isThisWeek ? null : endedOn,
            notify_users: isNotifyEnabled ? 1 : 0,
        }),
        onSuccess: (response) => {
            onSubmit(response.data.data);
            return queryClient.invalidateQueries({queryKey: ['trainer', 'availabilities']});
        },
    });

    if (isOpen !== wasOpen) {
        setWasOpen(isOpen);
        if (isOpen) {
            setDay(null);
            setStartTime(null);
            setEndTime(null);
            setRepeatKey(initialRepeatKey);
            setSlotMinutes(initialSlotMinutes);
            setEndedOn(null);
            setIsNotifyEnabled(true);
        }
    }
    const titleId = useId();

    const {reset: resetRegister} = registerMutation;
    useEffect(() => {
        if (isOpen) resetRegister();
    }, [isOpen, resetRegister]);

    const isThisWeek = repeatKey === AvailabilityRepeat.THIS_WEEK;
    const isFilled = day !== null && startTime !== null && endTime !== null && (isThisWeek || endedOn !== null);
    const isSubmitDisabled = !isFilled || registerMutation.isPending || registerMutation.isSuccess;

    const endDateLabel = isThisWeek ? FormatAvailabilityRepeat[AvailabilityRepeat.THIS_WEEK] : endedOn === null ? '선택' : formatMonthDay(endedOn);

    return (
        <BottomSheet
            isOpen={isOpen}
            onClose={onClose}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName="overflow-y-auto overscroll-contain rounded-tl-[24px] rounded-tr-[24px] bg-[var(--prot-color-surface-default)] pt-[29px] pb-[calc(var(--prot-shared-paddingbottom-24,24px)+env(safe-area-inset-bottom))] drop-shadow-[0px_-10px_15px_rgba(23,23,23,0.15)] dark:bg-[var(--prot-dark-background-main)] dark:drop-shadow-none"
        >
            <SheetHandle onClose={onClose} className="top-[0.5px]"/>

            <div className="flex flex-col gap-[var(--prot-shared-itemspacing-8,8px)] px-[var(--prot-shared-paddingleft-22,22px)]">
                <div className="flex flex-col gap-[var(--prot-shared-itemspacing-4,4px)] pb-[var(--prot-shared-paddingbottom-20,20px)]">
                    <h2 id={titleId} className={`font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>가능시간 등록</h2>
                    <p className={`font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>회원이 이 시간에 예약할 수 있어요</p>
                </div>

                <div className="flex flex-col gap-[var(--prot-shared-itemspacing-12,12px)]">
                    <div className="flex items-center gap-[var(--prot-shared-itemspacing-20,20px)]">
                        <AppSelect title="요일" value={day} options={dayOptions} onChange={setDay} className={`flex h-[38px] w-[74px] flex-none items-center justify-center rounded-[17.168px] border-[1.717px] border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] px-[8px] text-center font-semibold whitespace-nowrap dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] ${labelClassName} ${primaryTextClassName}`}>
                            {day === null ? '요일' : FormatWeekday[day]}
                        </AppSelect>
                        <div className="flex min-w-0 flex-1 items-center gap-[var(--prot-shared-itemspacing-8,8px)]">
                            <AppSelect title="시작 시간" value={startTime} options={startTimeOptions} onChange={setStartTime} className={timeInputClassName}>
                                <span className="min-w-0 truncate">{startTime ?? '시작'}</span>
                            </AppSelect>
                            <span className="flex-none font-normal text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">-</span>
                            <AppSelect title="끝 시간" value={endTime} options={endTimeOptions} onChange={setEndTime} className={timeInputClassName}>
                                <span className="min-w-0 truncate">{endTime ?? '끝'}</span>
                            </AppSelect>
                        </div>
                    </div>
                    <h3 className={`pt-[var(--prot-shared-paddingtop-6,6px)] font-extrabold ${bodySmallClassName} ${primaryTextClassName}`}>반복</h3>
                </div>

                <div role="radiogroup" aria-label="반복" className="grid grid-cols-3 gap-[var(--prot-shared-itemspacing-6,6px)]">
                    {repeats.map(repeat => (
                        <button key={repeat.key} type="button" role="radio" aria-checked={repeat.key === repeatKey} onClick={() => setRepeatKey(repeat.key)} className={`${repeatClassName} ${repeat.key === repeatKey ? selectedRepeatClassName : otherRepeatClassName}`}>
                            {repeat.label}
                        </button>
                    ))}
                </div>

                <div className={`${cardClassName} pt-[var(--prot-shared-paddingtop-5-1414289474487305,5.141px)]`}>
                    <AppSelect title="예약 단위" value={slotMinutes} options={slotOptions} onChange={setSlotMinutes} className={`${settingRowClassName} border-b-[0.571px] border-[var(--prot-color-supporting-0f172a-alpha-7)] dark:border-[var(--prot-dark-border-default)]`}>
                        <SettingRowContent label="예약 단위" value={`${slotMinutes}분`}/>
                    </AppSelect>
                    <label className={`relative ${settingRowClassName} ${isThisWeek ? 'cursor-default' : ''}`}>
                        <SettingRowContent label="종료일" value={endDateLabel}/>
                        <input type="date" aria-label="종료일" value={endedOn ?? ''} min={formatDate(new Date())} disabled={isThisWeek} onChange={event => setEndedOn(event.target.value === '' ? null : event.target.value)} onClick={event => event.currentTarget.showPicker?.()} className={nativePickerClassName}/>
                    </label>
                </div>

                <div className={`${cardClassName} flex items-center gap-[var(--prot-shared-itemspacing-10,10px)] px-[var(--prot-shared-paddingleft-13-571429252624512,13.571px)] pt-[var(--prot-shared-paddingtop-14,14px)] pb-[var(--prot-shared-paddingbottom-14,14px)]`}>
                    <div className="flex min-w-0 flex-1 flex-col gap-[var(--prot-shared-itemspacing-2,2px)]">
                        <span className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>회원에게 바뀐 시간 알림</span>
                        <span className={`font-normal text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${secondaryTextClassName}`}>내 회원에게 푸시 발송</span>
                    </div>
                    <button type="button" role="switch" aria-checked={isNotifyEnabled} aria-label="회원에게 바뀐 시간 알림" onClick={() => setIsNotifyEnabled(!isNotifyEnabled)} className="relative flex-none cursor-pointer rounded-full touch-target">
                        <SwitchTrack isOn={isNotifyEnabled} size="small"/>
                    </button>
                </div>

                <div className="grid grid-cols-[121.45fr_216.55fr] gap-[var(--prot-shared-itemspacing-8,8px)] pt-[var(--prot-shared-paddingtop-10,10px)]">
                    <button type="button" onClick={onClose} className={`h-[50px] min-w-0 ${secondaryButtonClassName} ${labelClassName}`}>취소</button>
                    <button type="button" onClick={() => registerMutation.mutate()} disabled={isSubmitDisabled} aria-haspopup="dialog" className={`h-[50px] min-w-0 ${isSubmitDisabled ? disabledPrimaryButtonClassName : primaryButtonClassName} ${labelClassName}`}>등록 완료</button>
                </div>
            </div>
        </BottomSheet>
    );
}
