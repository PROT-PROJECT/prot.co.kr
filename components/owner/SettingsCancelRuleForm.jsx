'use client';

import {useId, useState} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import Skeleton from "@/components/app/Skeleton";
import ThemeImg from "@/components/ThemeImg";
import OwnerSelect, {selectChevronClassName, selectGroupClassName} from "@/components/owner/OwnerSelect";
import useOwnerCenterQuery, {ownerCenterQueryKey} from "@/hooks/useOwnerCenterQuery";
import ownerCentersApi from "@/lib/api/owner/ownerCentersApi";
import {PtCancelPolicy} from "@/enums/types";
import {PT_CANCEL_HOURS_OPTIONS} from "@/lib/util/constants";
import {formatCancelPolicy, formatDate} from "@/lib/util/utils";
import {
    bodySmallClassName,
    borderColorClassName,
    controlClassName,
    defaultControlClassName,
    primaryTextClassName,
    secondaryTextClassName,
    selectedControlClassName,
    settingsCardButtonClassName,
    settingsCardClassName,
    settingsCardDescriptionClassName,
    settingsCardTitleClassName,
    surfaceClassName,
} from "@/components/owner/ownerClassNames";

// 설정 > PT 취소 규정 (Figma 센터 관리 / PT 취소 규정). 새로 결제하는 이용권부터 적용하고 이미 산 이용권은 산 때의 규정을 지킨다

const getOptionValue = (cancelPolicy, cancelHours) => (cancelHours === null ? cancelPolicy : `${cancelPolicy}-${cancelHours}`);

const policyOptions = [
    {cancelPolicy: PtCancelPolicy.PREVIOUS_DAY, cancelHours: null},
    ...[...PT_CANCEL_HOURS_OPTIONS].reverse().map(hours => ({cancelPolicy: PtCancelPolicy.HOURS_BEFORE, cancelHours: hours})),
    {cancelPolicy: PtCancelPolicy.BEFORE_START, cancelHours: null},
].map(option => ({
    ...option,
    value: getOptionValue(option.cancelPolicy, option.cancelHours),
    label: option.cancelPolicy === PtCancelPolicy.PREVIOUS_DAY ? `${formatCancelPolicy(option.cancelPolicy)} (기본)` : formatCancelPolicy(option.cancelPolicy, option.cancelHours),
}));

const restoreOptions = [{value: 1, label: '사유 입력 시 허용'}, {value: 0, label: '허용 안 함'}];

const labelClassName = `block font-bold ${bodySmallClassName} ${secondaryTextClassName}`;
const fieldClassName = `h-[40px] w-full rounded-[10px] border px-[12px] font-semibold ${bodySmallClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`;

export default function SettingsCancelRuleForm({className = ''}) {
    const {data: center, isLoading, isError} = useOwnerCenterQuery();

    if (isError) return null;
    if (isLoading) return <Skeleton className={`h-[420px] w-full rounded-[30px] ${className}`}/>;

    return <CancelRuleForm key={center.id} center={center} className={className}/>;
}

function CancelRuleForm({center, className}) {
    const fieldId = useId();
    const queryClient = useQueryClient();
    const today = formatDate(new Date());
    // 예정된 규정이 있으면 그 값을 보여 주고 고친다
    const saved = center.booking_cancel_scheduled ?? {
        booking_cancel_policy: center.booking_cancel_policy,
        booking_cancel_hours: center.booking_cancel_hours,
        is_booking_restorable: center.is_booking_restorable,
        effective_on: today,
    };
    const [value, setValue] = useState(getOptionValue(saved.booking_cancel_policy, saved.booking_cancel_hours));
    const [isRestorable, setIsRestorable] = useState(saved.is_booking_restorable);
    const [effectiveOn, setEffectiveOn] = useState(saved.effective_on);
    const [confirmHours, setConfirmHours] = useState(String(center.lesson_confirm_hours));
    // 기존 이용권에도 적용하려면 회원 동의를 요청한다 (법적문서 S12)
    const [asksExisting, setAsksExisting] = useState(false);
    const [changeReason, setChangeReason] = useState('');
    const selectedOption = policyOptions.find(option => option.value === value);

    const saveMutation = useMutation({
        mutationFn: () => ownerCentersApi.updateBookingCancelPolicy({
            booking_cancel_policy: selectedOption.cancelPolicy,
            booking_cancel_hours: selectedOption.cancelHours,
            is_booking_restorable: isRestorable,
            effective_on: effectiveOn,
            lesson_confirm_hours: Number(confirmHours),
            ...(asksExisting && {asks_existing: true, change_reason: changeReason.trim()}),
        }),
        onSuccess: () => {
            setAsksExisting(false);
            setChangeReason('');
            return queryClient.invalidateQueries({queryKey: ownerCenterQueryKey});
        },
    });
    const isChanged = value !== getOptionValue(saved.booking_cancel_policy, saved.booking_cancel_hours)
        || isRestorable !== saved.is_booking_restorable
        || effectiveOn !== saved.effective_on
        || confirmHours !== String(center.lesson_confirm_hours);
    const canSave = (isChanged || asksExisting) && (!asksExisting || changeReason.trim() !== '') && effectiveOn >= today && Number.isInteger(Number(confirmHours)) && Number(confirmHours) >= 1 && Number(confirmHours) <= 168 && !saveMutation.isPending;
    const startLabel = effectiveOn > today ? `${effectiveOn.replaceAll('-', '.')}부터` : '지금부터';

    return (
        <div className={`grid items-start gap-[20px] lg:grid-cols-2 ${className}`}>
            <section aria-labelledby={`${fieldId}-title`} className={`p-[24px] ${settingsCardClassName}`}>
                <h2 id={`${fieldId}-title`} className={settingsCardTitleClassName}>예약 취소와 노쇼</h2>
                <p className={`mt-[6px] ${settingsCardDescriptionClassName}`}>센터의 모든 PT 수업에 적용됩니다.</p>

                <span className={`mt-[20px] ${labelClassName}`}>취소 마감</span>
                <div className={`relative mt-[8px] ${selectGroupClassName}`}>
                    <OwnerSelect id={`${fieldId}-policy`} label="취소 마감" isLabelHidden value={value} options={policyOptions} onChange={setValue} className={`flex items-center pr-[38px] text-left ${fieldClassName}`}>
                        <span className="min-w-0 truncate">{selectedOption.label}</span>
                    </OwnerSelect>
                    <ThemeImg className={`pointer-events-none absolute top-1/2 right-[10px] size-[18px] -translate-y-1/2 ${selectChevronClassName}`} src="/images/owner-common/icon_select.svg" darkSrc="/images/owner-common/icon_select_dark.svg" width={18} height={18} alt=""/>
                </div>
                <p className={`mt-[8px] ${settingsCardDescriptionClassName}`}>마감 전에는 회차를 차감하지 않고 취소할 수 있습니다.</p>

                <div className={`mt-[20px] flex items-center justify-between border-t pt-[16px] ${borderColorClassName}`}>
                    <span className={labelClassName}>예약 후 미출석</span>
                    <span className={`rounded-[8px] border px-[10px] py-[4px] font-semibold ${bodySmallClassName} ${borderColorClassName} ${primaryTextClassName}`}>1회 차감</span>
                </div>
                <div role="group" aria-labelledby={`${fieldId}-restore`} className="mt-[14px] flex flex-wrap items-center justify-between gap-[8px]">
                    <span id={`${fieldId}-restore`} className={labelClassName}>회차 복구</span>
                    <div className="flex gap-[8px]">
                        {restoreOptions.map(option => (
                            <button key={option.value} type="button" aria-pressed={isRestorable === option.value} onClick={() => setIsRestorable(option.value)} className={`cursor-pointer ${controlClassName} !w-auto px-[14px] ${isRestorable === option.value ? selectedControlClassName : defaultControlClassName}`}>
                                {option.label}
                            </button>
                        ))}
                    </div>
                </div>

                <label htmlFor={`${fieldId}-confirm`} className={`mt-[20px] ${labelClassName}`}>수업 확인 기한 (시간)</label>
                <input id={`${fieldId}-confirm`} type="number" min={1} max={168} value={confirmHours} onChange={event => setConfirmHours(event.target.value)} className={`mt-[8px] ${fieldClassName}`}/>
                <p className={`mt-[8px] ${settingsCardDescriptionClassName}`}>수업일지를 보낸 뒤 이 시간 안에 회원이 답하지 않으면 자동 완료하고 1회를 차감합니다. 일지를 보내지 않은 수업은 자동 완료하지 않습니다.</p>

                <label htmlFor={`${fieldId}-date`} className={`mt-[20px] ${labelClassName}`}>시행일</label>
                <input id={`${fieldId}-date`} type="date" min={today} value={effectiveOn} onChange={event => setEffectiveOn(event.target.value)} className={`mt-[8px] ${fieldClassName}`}/>
                <p className={`mt-[16px] ${settingsCardDescriptionClassName}`}>이전 이용권에는 결제할 때 동의한 규정이 유지됩니다.</p>
                <label className={`mt-[12px] flex items-center gap-[8px] ${labelClassName}`}>
                    <input type="checkbox" checked={asksExisting} onChange={event => setAsksExisting(event.target.checked)}/>
                    기존 이용권 회원에게 변경 동의 요청
                </label>
                {asksExisting && <input type="text" aria-label="변경 사유" placeholder="변경 사유 (회원에게 보여요)" maxLength={200} value={changeReason} onChange={event => setChangeReason(event.target.value)} className={`mt-[8px] ${fieldClassName}`}/>}
            </section>

            <section aria-labelledby={`${fieldId}-preview`} className={`p-[24px] ${settingsCardClassName}`}>
                <h2 id={`${fieldId}-preview`} className={settingsCardTitleClassName}>회원 앱 공지 미리보기</h2>
                <div className={`mt-[16px] rounded-[16px] border p-[16px] ${borderColorClassName}`}>
                    <p className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>PT 예약 취소 규정이 변경됩니다</p>
                    <p className={`mt-[4px] ${settingsCardDescriptionClassName}`}>{startLabel} 결제하는 PT 이용권에 적용됩니다.</p>
                    <p className={`mt-[12px] ${bodySmallClassName} ${primaryTextClassName}`}>{formatCancelPolicy(selectedOption.cancelPolicy, selectedOption.cancelHours)} 앱에서 취소할 수 있어요.<br/>마감 후에는 센터에 직접 문의해 주세요.</p>
                    <p className={`mt-[12px] ${bodySmallClassName} ${primaryTextClassName}`}>예약한 수업에 참석하지 않으면 1회가 차감됩니다.</p>
                </div>
                <h3 className={`mt-[20px] ${labelClassName}`}>안내 방식</h3>
                <p className={`mt-[6px] ${settingsCardDescriptionClassName}`}>규정을 게시하면 PT 이용권을 가진 회원에게 알림이 발송됩니다.</p>
                <div className="mt-[20px] flex justify-end">
                    <button type="button" onClick={() => saveMutation.mutate()} disabled={!canSave} className={settingsCardButtonClassName}>규정 게시</button>
                </div>
            </section>
        </div>
    );
}
