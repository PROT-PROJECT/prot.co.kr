'use client';

import {useEffect, useId, useState} from "react";
import {LessonStatus} from "@/enums/statuses";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import BottomSheet from "@/components/app/BottomSheet";
import SheetHandle from "@/components/app/SheetHandle";
import AppSelect from "@/components/app/AppSelect";
import {disabledPrimaryButtonClassName, labelClassName, primaryButtonClassName, secondaryButtonClassName} from "@/components/app/commonClassNames";
import {nativePickerClassName} from "@/components/app/inputClassNames";
// 예약 단위, 종료일 카드는 PROT / Card (Kind=Schedule 92, Content 93) 로 회원 화면 카드와 같은 클래스다
import {cardClassName} from "@/components/trainer/trainerClassNames";
import SwitchTrack from "@/components/app/SwitchTrack";
import TrainerDialog, {useTrainerDialog} from "@/components/trainer/TrainerDialog";
import {formatTrainerHour} from "@/components/trainer/trainerBookingFormat";
import trainerAvailabilitiesApi from "@/lib/api/trainer/trainerAvailabilitiesApi";
import {AvailabilityRepeat, FormatAvailabilityRepeat, FormatWeekday, WeekdayDays} from "@/enums/types";
import {formatDate, formatMinutesOfDay, formatMonthDay, formatTime, toSelectOptions} from "@/lib/util/utils";

// 트레이너 가능시간 등록 바텀시트. Figma +버튼 후 바텀시트(1:9813), 다크(31:29847) 390x513.86 기준
// 일정 위에 시트가 뜬 모습(1:10215, 다크 31:30283)은 이 시트를 참고용으로 겹쳐 놓은 프레임이라 만들지 않는다
// Figma 프로토타입: 손잡이, 취소 → 닫기(CLOSE), 등록 완료 → 등록 완료 모달(12:20559). 시트를 띄우는 연결은 없어 전환은 다른 바텀시트와 같은 BottomSheet 기본값(아래에서 위로 0.3초 EASE_OUT)이다
// 딤은 시트 프레임(1:9813)의 Figma overlayBackground(검정 45%)다 (시트가 뜬 모습 프레임 1:10215 에 그려진 딤 색이 아니라 다른 시트와 같은 기준). 딤을 누르거나 아래로 끌어내려도 닫힌다 (BottomSheet)
// 반복, 회원에게 바뀐 시간 알림 스위치는 Figma 에 고른 모습이 있어 눌러 바꾼다 (그려진 매주, 켜짐으로 시작)
// 시트는 닫혀도 그려져 있어서, 열 때마다 처음 값(매주, 켜짐)으로 되돌린다
// 요일, 시작, 끝 시간, 예약 단위, 종료일은 고르는 화면이 Figma 에 없어(설계 07-5 "고르는 화면은 프론트에 필요하다") 그려진 칸 모양 그대로 두고 (사용자 지시 12-01, 확정된 것 트레이너-4, 트레이너연동-8)
//   요일, 시간, 예약 단위는 누르면 목록 시트(AppSelect)가 이 시트 위에 올라오고(사용자 지시 12-10), 종료일은 칸 위에 투명한 날짜 입력을 겹쳐 기기의 달력이 뜨게 한다
//   요일, 시간, 종료일은 Figma 에 그려진 값(월요일, 06:00 - 23:00, 6월 30일)이 입력 예시라 비어 있는 상태로 시작하고, 예약 단위는 Figma 값(60분)으로 시작한다
//   시간은 30분 간격(끝은 24:00 까지), 예약 단위는 30, 40, 50, 60, 90, 120분 가운데서 고른다 (서버는 10 ~ 240분)
//   이번 주만은 종료일을 받지 않아 종료일 칸을 막는다
// 등록 완료: POST /api/trainer/availabilities (day, start_time, end_time, repeat_type, slot_minutes, ended_on, notify_users). 다 고르기 전에는 누를 수 없다
//   성공하면 그 주 시간표(['trainer', 'availabilities'])를 무효화하고 응답(첫 날짜, 시간, 센터)으로 등록 완료 모달을 띄운다
//   끝이 시작보다 이르거나, 이미 지난 요일, 다른 가능시간과 겹침처럼 서버가 거절하면 그 문구가 알림으로 뜨고 시트에 머문다

const repeats = [AvailabilityRepeat.THIS_WEEK, AvailabilityRepeat.BIWEEKLY, AvailabilityRepeat.WEEKLY].map(repeatType => ({key: repeatType, label: FormatAvailabilityRepeat[repeatType]}));


// 목록 시트에 넣는 항목 [{value, label}]
// 30분 간격 시각. 시작은 00:00 ~ 23:30, 끝은 00:30 ~ 24:00
const toTimeOption = minutes => ({value: formatMinutesOfDay(minutes), label: formatMinutesOfDay(minutes)});

const startTimeOptions = Array.from({length: 48}, (_, index) => toTimeOption(index * 30));

const endTimeOptions = Array.from({length: 48}, (_, index) => toTimeOption((index + 1) * 30));

const slotOptions = [30, 40, 50, 60, 90, 120].map(minutes => ({value: minutes, label: `${minutes}분`}));

const dayOptions = toSelectOptions(WeekdayDays, FormatWeekday);

const initialSlotMinutes = 60;

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

// PROT / Input (Kind=Input 5). 테두리 1.717px 안쪽 여백 12px
const timeInputClassName = `flex h-[38px] min-w-0 flex-1 cursor-pointer items-center rounded-[var(--prot-shared-cornerradius-17-16788101196289,17.168px)] border-[1.717px] border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] px-[12px] text-left font-semibold ${bodySmallClassName} text-[color:var(--prot-color-text-muted-contrast)] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]`;

// 반복 칩 (PROT / Controls, Size=Medium). 고른 칩과 고르지 않은 칩 모두 1px 테두리라 골라도 크기가 같다. Figma 수정본은 높이 43px 다
// Figma 수정본은 고르지 않은 칩(이번 주만, 격주)이 SemiBold 12px, 고른 칩(매주)이 SemiBold 14px 라 고를 때 글자가 커지지 않게 많은 쪽(12px)으로 맞춘다
const repeatClassName = 'flex h-[43px] min-w-0 cursor-pointer items-center justify-center rounded-[12px] border px-[8px] text-center font-semibold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const selectedRepeatClassName = 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';

const otherRepeatClassName = `border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] ${primaryTextClassName}`;

// 예약 단위, 종료일 행. 값은 API 값이라 이름과 함께 한 줄로 두고 길면 말줄임한다
const settingRowClassName = 'flex w-full cursor-pointer items-center gap-[var(--prot-shared-itemspacing-10,10px)] px-[var(--prot-shared-paddingleft-16,16px)] pt-[var(--prot-shared-paddingtop-14,14px)] pb-[var(--prot-shared-paddingbottom-14,14px)] text-left';

const initialRepeatKey = AvailabilityRepeat.WEEKLY;

// 예약 단위, 종료일 행 안의 이름, 값, 오른쪽 화살표
function SettingRowContent({label, value}) {
    return (
        <>
            <span className={`min-w-0 flex-1 truncate font-semibold ${bodySmallClassName} ${secondaryTextClassName}`}>{label}</span>
            <span className={`min-w-0 truncate font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{value}</span>
            <ThemeImg className="flex-none" src="/images/app-common/icon_chevron_right.svg" darkSrc="/images/app-common/icon_chevron_right_dark.svg" width={18} height={18} alt=""/>
        </>
    );
}

// availability 가 있으면 수정 시트다 (Figma '예약 가능 시간 / 수정'). 삭제와 수정 완료는 onClose 로 닫는다. 이미 잡힌 수업은 그대로 남는다
// isOpen: 열림 여부, onClose: 닫기 (손잡이, 취소, 딤, 끌어내리기), onSubmit: 등록이 끝났을 때 등록한 가능시간(응답)으로 부른다 (등록 완료 모달을 띄운다)
// lessons: 시간표의 그 주 수업 (수정할 때 이 칸에 잡힌 수업 시각을 안내한다)
// viewedDate: 등록할 때 시간표에서 보고 있는 날짜. 저장 요청의 date 로 보낸다 (수정은 누른 칸의 날짜). 서버가 date 를 받아야 뒤의 주에 등록한 시간이 그 주에 생긴다
export default function AvailabilitySheet({isOpen, onClose, onSubmit, availability = null, viewedDate, lessons = []}) {
    const isEdit = availability !== null;
    const queryClient = useQueryClient();
    const [day, setDay] = useState(null);
    const [startTime, setStartTime] = useState(null);
    const [endTime, setEndTime] = useState(null);
    const [repeatKey, setRepeatKey] = useState(initialRepeatKey);
    const [slotMinutes, setSlotMinutes] = useState(initialSlotMinutes);
    const [endedOn, setEndedOn] = useState(null);
    const [isNotifyEnabled, setIsNotifyEnabled] = useState(true);
    // 반복 시간의 적용 범위. 고른 날짜(availability.date)가 지나지 않았을 때만 고른다
    const [scope, setScope] = useState('FOLLOWING');
    const isScoped = isEdit && availability.repeat_type !== AvailabilityRepeat.THIS_WEEK && availability.date >= formatDate(new Date());
    const scopeParams = isScoped ? {scope, occurrence_date: availability.date} : {};
    // 이번 일정만은 그날 하루라 요일, 반복, 종료일을 고르지 않는다
    const isOnce = isScoped && scope === 'ONCE';
    const [wasOpen, setWasOpen] = useState(isOpen);

    const registerMutation = useMutation({
        mutationFn: () => (isEdit ? params => trainerAvailabilitiesApi.update(availability.id, params) : trainerAvailabilitiesApi.store)({
            day: isOnce ? availability.day : day,
            start_time: startTime,
            end_time: endTime,
            repeat_type: repeatKey,
            slot_minutes: slotMinutes,
            ended_on: isThisWeek ? null : endedOn,
            notify_users: isNotifyEnabled ? 1 : 0,
            date: isEdit ? availability.date : viewedDate,
            ...scopeParams,
        }),
        onSuccess: (response) => {
            if (isEdit) onClose();
            else onSubmit(response.data.data);
            return queryClient.invalidateQueries({queryKey: ['trainer', 'availabilities']});
        },
    });

    const deleteMutation = useMutation({
        mutationFn: () => trainerAvailabilitiesApi.destroy(availability.id, scopeParams),
        onSuccess: () => {
            onClose();
            return queryClient.invalidateQueries({queryKey: ['trainer', 'availabilities']});
        },
    });

    // 이 칸에 잡힌 수업 시각 ('10시·14시'). 가능시간을 바꾸거나 지워도 그대로 남는다
    const keptHours = !isEdit ? [] : lessons
        .filter(lesson => formatDate(lesson.scheduled_started_at) === availability.date && [LessonStatus.SCHEDULED, LessonStatus.IN_PROGRESS].includes(lesson.status))
        .map(lesson => formatTime(lesson.scheduled_started_at))
        .filter(time => time >= availability.start_time && time < availability.end_time)
        .sort()
        .map(formatTrainerHour);
    const keptNotice = keptHours.length === 0 ? '확정된 수업은 유지돼요.' : `확정된 ${keptHours.join('·')} 수업은 유지돼요.`;

    const {openDialog, dialogProps} = useTrainerDialog();
    const confirmDelete = () => openDialog({
        title: '이 시간을 삭제할까요?',
        description: `${!isScoped ? `${FormatAvailabilityRepeat[availability.repeat_type]} ${FormatWeekday[availability.day]} ${availability.start_time}–${availability.end_time}` : scope === 'ONCE' ? `${formatMonthDay(availability.date)} 하루` : `${formatMonthDay(availability.date)}부터 ${FormatAvailabilityRepeat[availability.repeat_type]} ${FormatWeekday[availability.day]}`} 예약을 닫아요.\n${keptNotice}`,
        confirmLabel: '삭제하기',
        cancelLabel: '취소',
        onConfirm: () => deleteMutation.mutate(),
    });

    // 닫혔다가 열리는 렌더에서 바로 처음 값으로 되돌린다 (이전 값이 한 번도 그려지지 않게 effect 가 아니라 렌더 중에 바꾼다)
    if (isOpen !== wasOpen) {
        setWasOpen(isOpen);
        if (isOpen) {
            setDay(availability?.day ?? null);
            setStartTime(availability?.start_time ?? null);
            setEndTime(availability?.end_time ?? null);
            setRepeatKey(availability?.repeat_type ?? initialRepeatKey);
            setSlotMinutes(availability?.slot_minutes ?? initialSlotMinutes);
            // '이번 주만' 의 종료일은 그 하루라, 격주나 매주로 바꿀 때 그대로 보내지 않게 비워 둔다
            setEndedOn(availability?.repeat_type === AvailabilityRepeat.THIS_WEEK ? null : availability?.ended_on ?? null);
            setIsNotifyEnabled(true);
            setScope('FOLLOWING');
        }
    }
    const titleId = useId();

    // 다시 열면 지난 등록 결과(성공)를 지워 등록 완료를 다시 누를 수 있게 한다
    const {reset: resetRegister} = registerMutation;
    useEffect(() => {
        if (isOpen) resetRegister();
    }, [isOpen, resetRegister]);

    const isThisWeek = repeatKey === AvailabilityRepeat.THIS_WEEK;
    // 끝이 시작보다 늦은지는 서버가 거절 문구로 알려 준다. 여기서는 다 골랐는지만 본다
    const isFilled = day !== null && startTime !== null && endTime !== null && (isThisWeek || endedOn !== null);
    // 등록하고 완료 모달이 뜰 때까지 다시 누를 수 없다
    const isSubmitDisabled = !isFilled || registerMutation.isPending || registerMutation.isSuccess;

    const endDateLabel = isThisWeek ? FormatAvailabilityRepeat[AvailabilityRepeat.THIS_WEEK] : endedOn === null ? '선택' : formatMonthDay(endedOn);

    return (
        <>
        {/* 화면이 시트보다 낮으면 시트 안에서 스크롤한다 */}
        <BottomSheet
            isOpen={isOpen}
            onClose={onClose}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName="overflow-y-auto overscroll-contain rounded-tl-[24px] rounded-tr-[24px] bg-[var(--prot-color-surface-default)] pt-[29px] pb-[calc(var(--prot-shared-paddingbottom-24,24px)+env(safe-area-inset-bottom))] drop-shadow-[0px_-10px_15px_rgba(23,23,23,0.15)] dark:bg-[var(--prot-dark-background-main)] dark:drop-shadow-none"
        >
            {/* Figma 손잡이(42x5, 위 10px)는 공용 손잡이(38x4)보다 조금 커서 가운데만 맞춘다. 누르는 영역은 Figma 대로 위 0.5px 에 있다 */}
            <SheetHandle onClose={onClose} className="top-[0.5px]"/>

            <div className="flex flex-col gap-[var(--prot-shared-itemspacing-8,8px)] px-[var(--prot-shared-paddingleft-22,22px)]">
                <div className="flex flex-col gap-[var(--prot-shared-itemspacing-4,4px)] pb-[var(--prot-shared-paddingbottom-20,20px)]">
                    <h2 id={titleId} className={`font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>{!isEdit ? '가능시간 등록' : isScoped ? `${formatMonthDay(availability.date)} 예약 가능 시간` : '예약 가능 시간 수정'}</h2>
                    <p className={`font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{isEdit ? keptNotice : '회원이 이 시간에 예약할 수 있어요'}</p>
                </div>

                <div className="flex flex-col gap-[var(--prot-shared-itemspacing-12,12px)]">
                    <div className="flex items-center gap-[var(--prot-shared-itemspacing-20,20px)]">
                        {/* 고르는 요일 (공휴일은 가능시간 요일이 아니다) */}
                        {isOnce ? <span className={`w-[74px] flex-none text-center font-semibold ${labelClassName} ${primaryTextClassName}`}>{FormatWeekday[availability.day]}</span> : <AppSelect title="요일" value={day} options={dayOptions} onChange={setDay} className={`flex h-[38px] w-[74px] flex-none items-center justify-center rounded-[17.168px] border-[1.717px] border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] px-[8px] text-center font-semibold whitespace-nowrap dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] ${labelClassName} ${primaryTextClassName}`}>
                            {day === null ? '요일' : FormatWeekday[day]}
                        </AppSelect>}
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
                    {!isOnce && <h3 className={`pt-[var(--prot-shared-paddingtop-6,6px)] font-extrabold ${bodySmallClassName} ${primaryTextClassName}`}>반복</h3>}
                </div>

                {!isOnce && (
                    <div role="radiogroup" aria-label="반복" className="grid grid-cols-3 gap-[var(--prot-shared-itemspacing-6,6px)]">
                        {repeats.map(repeat => (
                            <button key={repeat.key} type="button" role="radio" aria-checked={repeat.key === repeatKey} onClick={() => setRepeatKey(repeat.key)} className={`${repeatClassName} ${repeat.key === repeatKey ? selectedRepeatClassName : otherRepeatClassName}`}>
                                {repeat.label}
                            </button>
                        ))}
                    </div>
                )}

                {isScoped && (
                    <>
                        <h3 className={`pt-[6px] font-extrabold ${bodySmallClassName} ${primaryTextClassName}`}>적용 범위</h3>
                        <div role="radiogroup" aria-label="적용 범위" className="grid grid-cols-2 gap-[var(--prot-shared-itemspacing-6,6px)]">
                            {[['ONCE', '이번 일정만'], ['FOLLOWING', '이후 일정도']].map(([key, label]) => (
                                <button key={key} type="button" role="radio" aria-checked={key === scope} onClick={() => setScope(key)} className={`${repeatClassName} ${key === scope ? selectedRepeatClassName : otherRepeatClassName}`}>{label}</button>
                            ))}
                        </div>
                    </>
                )}

                {/* 첫 행 아래 구분선(0.571px)은 행 높이에 들어간다. 카드 위 여백은 Figma 변수 값(5.141px)이다 */}
                <div className={`${cardClassName} pt-[var(--prot-shared-paddingtop-5-1414289474487305,5.141px)]`}>
                    <AppSelect title="예약 단위" value={slotMinutes} options={slotOptions} onChange={setSlotMinutes} className={`${settingRowClassName} ${isOnce ? '' : 'border-b-[0.571px]'} border-[var(--prot-color-supporting-0f172a-alpha-7)] dark:border-[var(--prot-dark-border-default)]`}>
                        <SettingRowContent label="예약 단위" value={`${slotMinutes}분`}/>
                    </AppSelect>
                    {!isOnce && (
                        <label className={`relative ${settingRowClassName} ${isThisWeek ? 'cursor-default' : ''}`}>
                            <SettingRowContent label="종료일" value={endDateLabel}/>
                            {/* 데스크톱 브라우저는 날짜 칸을 눌러도 고르는 창이 뜨지 않아 누를 때 직접 띄운다 */}
                            <input type="date" aria-label="종료일" value={endedOn ?? ''} min={formatDate(new Date())} disabled={isThisWeek} onChange={event => setEndedOn(event.target.value === '' ? null : event.target.value)} onClick={event => event.currentTarget.showPicker?.()} className={nativePickerClassName}/>
                        </label>
                    )}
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

                {/* Figma 버튼 폭 비율(121.45 : 216.55)대로 나눈다 */}
                <div className="grid grid-cols-[121.45fr_216.55fr] gap-[var(--prot-shared-itemspacing-8,8px)] pt-[var(--prot-shared-paddingtop-10,10px)]">
                    <button type="button" onClick={isEdit ? confirmDelete : onClose} disabled={deleteMutation.isPending} className={`h-[50px] min-w-0 ${secondaryButtonClassName} ${labelClassName}`}>{isEdit ? '삭제' : '취소'}</button>
                    <button type="button" onClick={() => registerMutation.mutate()} disabled={isSubmitDisabled} aria-haspopup={isEdit ? undefined : 'dialog'} className={`h-[50px] min-w-0 ${isSubmitDisabled ? disabledPrimaryButtonClassName : primaryButtonClassName} ${labelClassName}`}>{isEdit ? '수정 완료' : '등록 완료'}</button>
                </div>
            </div>
        </BottomSheet>
        <TrainerDialog {...dialogProps}/>
        </>
    );
}
