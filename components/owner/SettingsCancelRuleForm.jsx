'use client';

import {showToast} from "@/lib/util/toast";
import {showConfirm} from "@/lib/util/dialog";
import {useId, useState} from "react";
import {useRouter} from "next/navigation";
import CenterModal from "@/components/app/CenterModal";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import Skeleton from "@/components/app/Skeleton";
import ThemeImg from "@/components/ThemeImg";
import OwnerSelect, {selectChevronClassName, selectGroupClassName} from "@/components/owner/OwnerSelect";
import useOwnerCenterQuery, {ownerCenterQueryKey} from "@/hooks/useOwnerCenterQuery";
import ownerCentersApi from "@/lib/api/owner/ownerCentersApi";
import {FormatPtCancelPolicy, PtCancelPolicy} from "@/enums/types";
import {PT_CANCEL_HOURS_OPTIONS} from "@/lib/util/constants";
import {formatCancelPolicy, formatDate, formatKoreanDate, formatMonthDayOrFullDate} from "@/lib/util/utils";
import {
    bodySmallClassName,
    borderColorClassName,
    controlClassName,
    defaultControlClassName,
    dialogTitleClassName,
    modalCancelButtonClassName,
    modalDescriptionClassName,
    modalFooterClassName,
    modalInfoRowClassName,
    modalPanelClassName,
    modalSaveButtonClassName,
    modalTitleBarClassName,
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

// 고르는 순서와 글자는 시안(마감 선택)대로다
const policyOptions = [
    {cancelPolicy: PtCancelPolicy.BEFORE_START, cancelHours: null, label: '수업 시작 전까지'},
    ...PT_CANCEL_HOURS_OPTIONS.map(hours => ({cancelPolicy: PtCancelPolicy.HOURS_BEFORE, cancelHours: hours, label: `수업 ${hours}시간 전`})),
    {cancelPolicy: PtCancelPolicy.PREVIOUS_DAY, cancelHours: null, label: '수업 전날까지'},
].map(option => ({...option, value: getOptionValue(option.cancelPolicy, option.cancelHours)}));

// '수업 시작 24시간 전'
const getRuleLabel = (policy, hours) => (policy === PtCancelPolicy.HOURS_BEFORE ? `수업 시작 ${hours}시간 전` : FormatPtCancelPolicy[policy]);

// 바꾸기 전후를 나란히 쓸 때의 짧은 글자 '24시간'
const getShortRuleLabel = (policy, hours) => {
    if (policy === PtCancelPolicy.HOURS_BEFORE) return `${hours}시간`;
    return policy === PtCancelPolicy.PREVIOUS_DAY ? '전날' : '시작 전';
};

const deadlineSentences = {
    [PtCancelPolicy.HOURS_BEFORE]: hours => `수업 시작 ${hours}시간 전`,
    [PtCancelPolicy.PREVIOUS_DAY]: () => '수업 전날 오후 11시 59분에',
    [PtCancelPolicy.BEFORE_START]: () => '수업 시작 시각에',
};

// 시행일 이틀 뒤 오후 10시 수업을 예로 든다
const getDeadlineExample = (startsOn, hours) => {
    const lesson = new Date(`${startsOn}T22:00:00`);
    lesson.setDate(lesson.getDate() + 2);
    const deadline = new Date(lesson.getTime() - hours * 60 * 60 * 1000);
    const day = deadline.getDate() === lesson.getDate() ? '당일' : `${deadline.getMonth() + 1}월 ${deadline.getDate()}일`;
    const hour = deadline.getHours();

    return `${lesson.getMonth() + 1}월 ${lesson.getDate()}일 오후 10시 수업은 ${day} ${hour < 12 ? '오전' : '오후'} ${hour % 12 || 12}시 전까지 취소할 수 있어요.`;
};

const restoreOptions = [{value: 1, label: '사유 입력 시 허용'}, {value: 0, label: '허용 안 함'}];

const labelClassName = `block font-bold ${bodySmallClassName} ${secondaryTextClassName}`;
const fieldClassName = `h-[40px] w-full rounded-[10px] border px-[12px] font-semibold ${bodySmallClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`;
const accentBadgeClassName = `flex-none rounded-[8px] px-[10px] py-[4px] font-semibold bg-[var(--prot-color-supporting-ef4444-alpha-10)] text-[color:var(--prot-color-text-accent-contrast)] dark:bg-[var(--prot-dark-feedback-errorSurface)] dark:text-[color:var(--prot-dark-brand-primary)] ${bodySmallClassName}`;
const noticeBoxClassName = `rounded-[16px] border p-[16px] ${borderColorClassName}`;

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
    const [isComparing, setIsComparing] = useState(false);
    const selectedOption = policyOptions.find(option => option.value === value);

    const router = useRouter();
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
            // Figma 19 취소 규정 / 게시 완료. 서버는 공지를 올리지 않고 이용권을 가진 회원에게 알림만 보내 그만큼만 알린다
            showConfirm({title: '취소 규정을 게시했습니다', description: '규정이 바뀌면 PT 이용권을 가진 회원에게 알림이 갑니다.', confirmLabel: '센터 관리'})
                .then(isMove => isMove && router.push('/owner/settings'));
            setIsComparing(false);
            setAsksExisting(false);
            setChangeReason('');
            return queryClient.invalidateQueries({queryKey: ownerCenterQueryKey});
        },
    });
    const isChanged = value !== getOptionValue(saved.booking_cancel_policy, saved.booking_cancel_hours)
        || isRestorable !== saved.is_booking_restorable
        || effectiveOn !== saved.effective_on
        || confirmHours !== String(center.lesson_confirm_hours);
    const isValid = effectiveOn >= today && Number.isInteger(Number(confirmHours)) && Number(confirmHours) >= 1 && Number(confirmHours) <= 168;
    const canSave = (isChanged || asksExisting) && (!asksExisting || changeReason.trim() !== '') && isValid && !saveMutation.isPending;
    const startsLater = effectiveOn > today;
    const current = {policy: center.booking_cancel_policy, hours: center.booking_cancel_hours};
    const isRuleChanged = value !== getOptionValue(current.policy, current.hours);
    const reset = () => {
        setValue(getOptionValue(saved.booking_cancel_policy, saved.booking_cancel_hours));
        setIsRestorable(saved.is_booking_restorable);
        setEffectiveOn(saved.effective_on);
        setConfirmHours(String(center.lesson_confirm_hours));
        setAsksExisting(false);
        setChangeReason('');
    };
    const closeComparing = () => {
        if (!saveMutation.isPending) setIsComparing(false);
    };

    return (
        <div className={className}>
            <div className="grid items-start gap-[20px] lg:grid-cols-2">
                <section aria-labelledby={`${fieldId}-title`} className={`p-[24px] ${settingsCardClassName}`}>
                    <h2 id={`${fieldId}-title`} className={settingsCardTitleClassName}>예약 취소와 노쇼</h2>

                    <span className={`mt-[20px] ${labelClassName}`}>취소 마감</span>
                    <div className={`relative mt-[8px] ${selectGroupClassName}`}>
                        <OwnerSelect id={`${fieldId}-policy`} label="취소 마감" isLabelHidden value={value} options={policyOptions} onChange={setValue} className={`flex items-center pr-[38px] text-left ${fieldClassName}`}>
                            <span className="min-w-0 truncate">{selectedOption.label}</span>
                        </OwnerSelect>
                        <ThemeImg className={`pointer-events-none absolute top-1/2 right-[10px] size-[18px] -translate-y-1/2 ${selectChevronClassName}`} src="/images/owner-common/icon_select.svg" darkSrc="/images/owner-common/icon_select_dark.svg" width={18} height={18} alt=""/>
                    </div>
                    <p className={`mt-[8px] ${settingsCardDescriptionClassName}`}>마감 전에는 회차를 차감하지 않고 취소할 수 있습니다.</p>

                    <div className={`mt-[20px] flex items-center justify-between gap-[8px] border-t pt-[16px] ${borderColorClassName}`}>
                        <h3 className={labelClassName}>노쇼</h3>
                        <span className={accentBadgeClassName}>1회 차감</span>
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

                    <label htmlFor={`${fieldId}-date`} className={`mt-[20px] ${labelClassName}`}>시행일</label>
                    <input id={`${fieldId}-date`} type="date" min={today} value={effectiveOn} onChange={event => setEffectiveOn(event.target.value)} className={`mt-[8px] ${fieldClassName}`}/>
                    <p className={`mt-[16px] ${settingsCardDescriptionClassName}`}>
                        {isRuleChanged
                            ? `변경 전 ${getShortRuleLabel(current.policy, current.hours)} → 변경 후 ${getShortRuleLabel(selectedOption.cancelPolicy, selectedOption.cancelHours)}`
                            : `현재 규정 / ${getRuleLabel(current.policy, current.hours)} 마감`}
                        <br/>기존 이용권은 회원이 새 규정에 동의할 때까지 구매 당시 조건을 유지합니다.
                    </p>

                    {/* 시안에 없는 칸. 서버가 규정과 같이 받는다 */}
                    <label htmlFor={`${fieldId}-confirm`} className={`mt-[20px] ${labelClassName}`}>수업 확인 기한 (시간)</label>
                    <input id={`${fieldId}-confirm`} type="number" min={1} max={168} value={confirmHours} onChange={event => setConfirmHours(event.target.value)} className={`mt-[8px] ${fieldClassName}`}/>
                    <p className={`mt-[8px] ${settingsCardDescriptionClassName}`}>수업일지를 보낸 뒤 이 시간 안에 회원이 답하지 않으면 자동 완료하고 1회를 차감합니다. 일지를 보내지 않은 수업은 자동 완료하지 않습니다.</p>
                </section>

                <section aria-labelledby={`${fieldId}-preview`} className={`p-[24px] ${settingsCardClassName}`}>
                    <div className="flex items-center justify-between gap-[8px]">
                        <h2 id={`${fieldId}-preview`} className={settingsCardTitleClassName}>회원 앱 공지 미리보기</h2>
                        <span className={accentBadgeClassName}>예시</span>
                    </div>
                    <div className={`mt-[16px] ${noticeBoxClassName}`}>
                        <p className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>PT 예약 취소 규정이 변경됩니다</p>
                        <p className={`mt-[4px] ${settingsCardDescriptionClassName}`}>{startsLater ? `${formatMonthDayOrFullDate(effectiveOn)} 이후` : '지금부터'} 구매하거나 변경에 동의한 회원에게 적용됩니다.</p>
                        <p className={`mt-[12px] border-t pt-[12px] ${borderColorClassName} ${bodySmallClassName} ${primaryTextClassName}`}>{deadlineSentences[selectedOption.cancelPolicy](selectedOption.cancelHours)} 마감되며, 마감 시각 전까지 취소할 수 있어요.<br/>마감 후에는 센터에 직접 문의해 주세요.</p>
                        <p className={`mt-[12px] ${bodySmallClassName} ${primaryTextClassName}`}>마감 뒤에는 앱에서 취소할 수 없고, 노쇼는 1회가 차감됩니다.</p>
                    </div>
                    <h3 className={`mt-[20px] ${labelClassName}`}>안내 방식</h3>
                    <p className={`mt-[6px] ${settingsCardDescriptionClassName}`}>취소 규정이나 시행일을 바꿔 게시하면 PT 이용권을 보유한 회원에게 알림이 발송됩니다.</p>
                </section>
            </div>

            <div className="mt-[20px] flex flex-wrap items-center justify-between gap-[8px]">
                {/* 차감 여부와 복구 권한은 서버에 설정이 없다 */}
                <button type="button" disabled className={settingsCardButtonClassName}>차감과 복구 권한</button>
                <div className="flex gap-[8px]">
                    <button type="button" onClick={reset} disabled={!(isChanged || asksExisting) || saveMutation.isPending} className={settingsCardButtonClassName}>취소</button>
                    {/* 규정이 그대로여도 기존 회원 동의는 요청할 수 있어 비교 창은 연다 */}
                    <button type="button" aria-haspopup="dialog" onClick={() => setIsComparing(true)} disabled={!isValid} className={`${modalSaveButtonClassName} min-w-[136px] !rounded-[10px]`}>규정 비교 및 게시</button>
                </div>
            </div>

            <CenterModal isOpen={isComparing} onClose={closeComparing} dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy={`${fieldId}-compare`} panelClassName={modalPanelClassName}>
                <div className={`pb-[16.903px] ${modalTitleBarClassName}`}>
                    <h2 id={`${fieldId}-compare`} className={dialogTitleClassName}>취소 규정 변경 확인</h2>
                    <p className={`break-keep ${modalDescriptionClassName}`}>{center.name} / {startsLater ? `${formatKoreanDate(effectiveOn)} 시행` : '게시하면 바로 시행'}</p>
                </div>

                <div className="flex flex-col gap-[14px] pt-[14px] pr-[23.81px] pl-[24.02px]">
                    <div>
                        <p className={labelClassName}>적용 대상</p>
                        <div className={`mt-[8px] flex items-center justify-between gap-[8px] ${noticeBoxClassName} !py-[10px]`}>
                            <span className={`min-w-0 font-semibold break-keep ${bodySmallClassName} ${primaryTextClassName}`}>모든 PT 이용권 · {asksExisting ? '신규 구매 및 변경 동의 회원' : '신규 구매 회원'}</span>
                            <button type="button" aria-pressed={asksExisting} onClick={() => setAsksExisting(!asksExisting)} className={`flex-none cursor-pointer font-semibold ${bodySmallClassName} ${secondaryTextClassName}`}>변경</button>
                        </div>
                        {asksExisting && <input type="text" aria-label="변경 사유" placeholder="변경 사유 (회원에게 보여요)" maxLength={200} value={changeReason} onChange={event => setChangeReason(event.target.value)} className={`mt-[8px] ${fieldClassName}`}/>}
                    </div>

                    <div className={noticeBoxClassName}>
                        <p className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>취소 기한</p>
                        <dl className="mt-[4px]">
                            <div className={modalInfoRowClassName}>
                                <dt className={secondaryTextClassName}>기존</dt>
                                <dd className={`text-right font-semibold ${primaryTextClassName}`}>{getRuleLabel(current.policy, current.hours)}</dd>
                            </div>
                            <div className={modalInfoRowClassName}>
                                <dt className={secondaryTextClassName}>변경</dt>
                                <dd className="text-right font-semibold text-[color:var(--prot-color-text-accent-contrast)] dark:text-[color:var(--prot-dark-brand-primary)]">{getRuleLabel(selectedOption.cancelPolicy, selectedOption.cancelHours)}</dd>
                            </div>
                            <div className={modalInfoRowClassName}>
                                <dt className={secondaryTextClassName}>노쇼</dt>
                                <dd className={`text-right font-semibold ${primaryTextClassName}`}>1회 차감</dd>
                            </div>
                        </dl>
                    </div>

                    <div className={noticeBoxClassName}>
                        <p className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>회원 안내 미리보기</p>
                        <p className={`mt-[6px] break-keep ${bodySmallClassName} ${primaryTextClassName}`}>
                            {startsLater ? `${formatMonthDayOrFullDate(effectiveOn)}부터` : '지금부터'} {formatCancelPolicy(selectedOption.cancelPolicy, selectedOption.cancelHours)} 취소할 수 있어요. {selectedOption.cancelHours !== null && `${getDeadlineExample(effectiveOn, selectedOption.cancelHours)} `}기존 회원은 새 규정에 동의하지 않으면 구매 당시 조건을 유지해요.
                        </p>
                    </div>

                    <p className={settingsCardDescriptionClassName}>이용권에 저장된 동의 시점과 규정은 유지됩니다.</p>
                </div>

                <div className={modalFooterClassName}>
                    <button type="button" onClick={closeComparing} disabled={saveMutation.isPending} className={`${modalCancelButtonClassName} !w-auto px-[14px] disabled:cursor-default`}>다시 수정</button>
                    <button type="button" onClick={() => saveMutation.mutate()} disabled={!canSave} className={modalSaveButtonClassName}>변경 안내 게시</button>
                </div>
            </CenterModal>
        </div>
    );
}
