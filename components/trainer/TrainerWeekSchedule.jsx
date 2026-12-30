'use client';

import {useState} from "react";
import Link from "next/link";
import {useQuery} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import HomeIconDot from "@/components/app/HomeIconDot";
import Skeleton from "@/components/app/Skeleton";
import AvailabilitySheet from "@/components/trainer/AvailabilitySheet";
import LessonDetailSheet from "@/components/trainer/LessonDetailSheet";
import NoCenterNotice from "@/components/trainer/NoCenterNotice";
import useLessonDetailSheet from "@/hooks/useLessonDetailSheet";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";
import useTrainerPendingBookingCountQuery from "@/hooks/useTrainerPendingBookingCountQuery";
import trainerAvailabilitiesApi from "@/lib/api/trainer/trainerAvailabilitiesApi";
import {addDays, formatDate, formatMonthDay, formatSameDayEndTime, formatTime, getMinutesOfDay, getMonthDayWeekday, getWeekStartDate, isDateText} from "@/lib/util/utils";
import useSwipe from "@/hooks/useSwipe";
import useQueryForm from "@/hooks/useQueryForm";

// 트레이너앱 일정의 머리줄(제목, 그 주 날짜, 예약 신청과 전체일정 아이콘)과 주간 시간표. Figma 일정_트레이너(1:9306), 다크(31:29198)
// 그 주(오늘이 든 주의 월 ~ 일) 가능 칸과 수업 마감 칸은 GET /api/trainer/availabilities?date=오늘 (설계 07 화면별 API 68)
//   머리 '5월 12일 ~ 18일' 은 응답의 started_on, ended_on 이다. 달이 바뀌면 끝 날짜에도 달을 붙인다
//   가능 칸은 availabilities(날짜, 시작, 끝), 마감 칸은 lessons(취소가 아닌 수업, 회원 이름)이다. 칸의 세로 자리와 높이는 시간으로 계산한다 (6시 줄 맨 위가 0, 한 시간 28px)
//   시간표는 6시부터 24시까지라 6시 전 시간은 그리지 않는다
// Figma 는 월요일 열을 강조했다. 오늘 열을 강조한다 (Figma 가 그린 날이 월요일이라고 본다)
// Figma 에 주를 넘기는 버튼이 없어 이번 주만 그린다
// 가능시간을 등록하면 ['trainer', 'availabilities'] 로 무효화한다 (AvailabilitySheet). 예약 수락도 같다 (BookingRequestSheet)
// 수업 예약 승인 아이콘의 빨간 점은 승인 대기 신청이 있을 때만 그린다 (홈 승인 대기 카드와 같은 수, useTrainerPendingBookingCountQuery)
//   Figma 는 점이 아이콘 그림 안에 있어 늘 보여서, 점을 뺀 그림 위에 Figma 점 자리(위 1.1px, 왼쪽 20.19px, 4px)로 그린다 (홈 메시지 아이콘 점과 같다, 정해야할것 연동-27)
// 지금 센터가 없으면 서버가 거절해서 부르지 않는다 (useTrainerCenterStatus)
// 마감 칸(수업)을 누르면 수업 상세 시트(LessonDetailSheet)를 띄운다. Figma 연결은 없고 칸에 회원 이름이 잘려 보여서 더했다 (사용자 지시 12-11). 가능 칸은 누를 수 없다
//   칸은 위아래로 붙은 수업 칸이 있어 누르는 영역을 44px 로 넓히지 않는다 (넓히면 이웃 칸을 덮는다)

const firstHour = 6;

const lastHour = 24;

const hours = Array.from({length: lastHour - firstHour + 1}, (_, index) => firstHour + index);

// 그 주는 월요일부터 센다 (응답 started_on). 받기 전에도 요일 글자는 이 순서로 그린다
const weekdayLabels = ['월', '화', '수', '목', '금', '토', '일'];

// 시간 한 줄 높이 (px)
const hourHeight = 28;

// 열 순서대로 시간표 위에 겹쳐 그리는 칸이 놓일 열. Tailwind 가 소스의 글자로 클래스를 만들어서 열 클래스를 글자 그대로 둔다
const columnClassNames = ['col-start-2', 'col-start-3', 'col-start-4', 'col-start-5', 'col-start-6', 'col-start-7', 'col-start-8'];

// 시간 열 30px 와 요일 7열. 머리 줄, 시간 줄, 겹쳐 그리는 칸이 같은 열을 쓴다
const gridColumnsClassName = 'grid grid-cols-[30px_repeat(7,minmax(0,1fr))]';

const lineClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] dark:border-[var(--prot-dark-border-default)]';

const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const legendTextClassName = `font-normal whitespace-nowrap text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)] ${captionClassName}`;

const weekQueryKey = (date) => ['trainer', 'availabilities', {date}];

// 받는 동안 시간표 위에 회색 상자로 그리는 칸 자리 (요일 열 순서, 시작, 끝). 회원앱 트레이너 시간표 스켈레톤과 같은 방식이다
const skeletonSlots = [
    {dayIndex: 0, startTime: '09:00', endTime: '12:00'},
    {dayIndex: 1, startTime: '14:00', endTime: '18:00'},
    {dayIndex: 2, startTime: '10:00', endTime: '13:00'},
    {dayIndex: 3, startTime: '15:00', endTime: '20:00'},
    {dayIndex: 4, startTime: '09:00', endTime: '12:00'},
    {dayIndex: 5, startTime: '11:00', endTime: '15:00'},
];

// 'HH:MM' 을 시간표 맨 위(6시)부터의 px 로 바꾼다 (24:00 은 맨 아래)
const toOffset = (time) => (getMinutesOfDay(time) / 60 - firstHour) * hourHeight;

// 수업 마감 칸의 끝 시각. 다음 날로 넘어가는 수업(23:30 ~ 00:30)은 그날 24:00 까지 그린다
const getLessonEndTime = (lesson) => formatSameDayEndTime(lesson.scheduled_started_at, lesson.scheduled_ended_at);

// 시작, 끝 시각으로 칸의 세로 자리. 6시 전 부분은 자르고, 다 6시 전이면 null
const getSlotStyle = (startTime, endTime) => {
    const top = Math.max(toOffset(startTime), 0);
    const bottom = toOffset(endTime);
    if (bottom <= top) return null;

    return {marginTop: `${top}px`, height: `${bottom - top}px`};
};

// 머리 날짜 '11월 23일 ~ 29일'. 달이 바뀌면 '11월 30일 ~ 12월 6일'
const formatWeekRange = (startedOn, endedOn) => {
    const start = getMonthDayWeekday(startedOn);
    const end = getMonthDayWeekday(endedOn);

    return start.month === end.month ? `${formatMonthDay(startedOn)} ~ ${end.day}일` : `${formatMonthDay(startedOn)} ~ ${formatMonthDay(endedOn)}`;
};

export default function TrainerWeekSchedule() {
    const today = formatDate(new Date());
    // 보고 있는 주는 주소(?date=)에 둔다. 좌우로 밀면 이전, 다음 주로 간다 (디자인 피드백)
    const {form, setForm} = useQueryForm({date: today});
    const shownDate = isDateText(form.date) ? form.date : today;
    const showWeek = (offset) => setForm({date: addDays(getWeekStartDate(shownDate), offset * 7)});
    const swipeHandlers = useSwipe(() => showWeek(-1), () => showWeek(1));
    const {isChecked, hasCenter, canLoadCenterData} = useTrainerCenterStatus();
    const {data: week, isError: isWeekError} = useQuery({
        queryKey: weekQueryKey(shownDate),
        queryFn: () => trainerAvailabilitiesApi.index({date: shownDate}).then(response => response.data.data),
        enabled: canLoadCenterData,
    });
    const {data: pendingBookingCount, isError: isPendingBookingCountError} = useTrainerPendingBookingCountQuery(canLoadCenterData);
    const lessonSheet = useLessonDetailSheet();
    // 가능 칸을 누르면 수정 시트를 띄운다. 닫는 전환 동안 내용이 남게 값은 비우지 않는다
    const [editing, setEditing] = useState(null);
    const [isEditOpen, setIsEditOpen] = useState(false);
    // 근무 센터가 없어지면 쿼리가 멈춰 이전 센터의 수가 남아서, 홈 승인 대기 카드처럼 센터가 있을 때만 본다. 다시 받기에 실패하면 홈 아이콘 점처럼 그리지 않는다
    const hasPendingBooking = hasCenter && !isPendingBookingCountError && pendingBookingCount !== undefined && pendingBookingCount > 0;

    // 그 주 월 ~ 일 날짜. 받기 전에는 날짜를 모르므로 요일 글자만 그리고 오늘 열 강조도 하지 않는다
    const dates = week === undefined ? null : weekdayLabels.map((_, index) => addDays(week.started_on, index));
    const getColumnClassName = (dateTime) => columnClassNames[dates.indexOf(formatDate(dateTime))];
    const isToday = (index) => dates !== null && dates[index] === today;
    const isWeekLoading = !isChecked || (hasCenter && week === undefined && !isWeekError);

    return (
        <>
            <header className="flex items-start justify-between gap-[12px] pr-[19.996px] pl-[20px]">
                <div className="mt-[6px] flex min-w-0 flex-col gap-[1.99px]">
                    <h1 className="font-extrabold whitespace-nowrap text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">일정</h1>
                    {week !== undefined && (
                        <p className="font-normal whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{formatWeekRange(week.started_on, week.ended_on)}</p>
                    )}
                    {/* 그 주 날짜(14px 글자, 20px 줄) 자리 */}
                    {isWeekLoading && <Skeleton className="my-[3px] h-[14px] w-[100px] rounded-[4px]"/>}
                </div>
                <div className="mt-[14.9px] flex flex-none items-start gap-[8px]">
                    {/* Figma 그림이 24px 자리보다 0.19px 넓다 */}
                    <Link href="/trainer/schedule/requests" className="relative block size-[24px] cursor-pointer before:absolute before:-inset-y-[10px] before:-left-[10px] before:-right-[4px]">
                        <ThemeImg className="h-[24px] w-[24.1875px] max-w-none" src="/images/trainer-schedule/icon_requests.svg" darkSrc="/images/trainer-schedule/icon_requests_dark.svg" width={24} height={24} alt="수업 예약 승인"/>
                        {/* 점 하나라 받기 전 자리를 따로 그리지 않는다. 실패 문구는 axiosInstance 가 띄운다 */}
                        {hasPendingBooking && <HomeIconDot className="top-[1.1px] left-[20.19px]"/>}
                    </Link>
                    <Link href="/trainer/schedule/all" className="relative mt-[0.998px] block size-[22.004px] cursor-pointer before:absolute before:-inset-y-[11px] before:-left-[4px] before:-right-[11px]">
                        <ThemeImg className="size-[22.004px]" src="/images/trainer-schedule/icon_calendar.svg" darkSrc="/images/trainer-schedule/icon_calendar_dark.svg" width={22} height={22} alt="전체 일정"/>
                    </Link>
                </div>
            </header>

            <main>
                {/* 범례 */}
                <div className="mt-[22.01px] flex flex-wrap gap-[13px] px-[24px]">
                    <span className="flex h-[13px] items-center gap-[5px]">
                        <span className="h-[10px] w-[14px] flex-none rounded-[3px] border border-dashed border-[var(--prot-color-status-success)] bg-[var(--prot-color-status-success-alpha-12)] dark:border-[var(--prot-dark-feedback-success)] dark:bg-[var(--prot-dark-feedback-successSurface)]"/>
                        <span className={legendTextClassName}>가능</span>
                    </span>
                    <span className="flex h-[13px] items-center gap-[5px]">
                        <span className="h-[10px] w-[14px] flex-none rounded-[3px] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]"/>
                        <span className={legendTextClassName}>마감</span>
                    </span>
                </div>

                {/* 근무 중인 헬스장이 없으면 시간표 위에 안내와 헬스장 추가하기 링크를 둔다 */}
                {isChecked && !hasCenter && <NoCenterNotice className="mt-[4px] px-[24px]"/>}

                <div {...swipeHandlers} aria-busy={isWeekLoading ? 'true' : undefined} className="relative mx-[20px] mt-[4px] overflow-clip rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] shadow-[0px_1px_2px_0px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-none">
                    {/* 요일 머리 줄. Figma 는 줄을 46px 로 그리고 요일 칸(56px)을 줄 아래로 10px 내려 그려서 날짜 숫자가 줄 아래 선에 닿아보였다. 줄을 요일 칸 높이(56px)에 아래 선(0.571px)을 더한 높이로 둔다 (사용자 지시 12-01) */}
                    <div className={`${gridColumnsClassName} h-[56.571px] border-b-[0.571px] ${lineClassName}`}>
                        <div/>
                        {weekdayLabels.map((weekday, index) => {
                            const isHighlighted = isToday(index);

                            return (
                                <div key={weekday} className={`flex flex-col items-center gap-[var(--prot-shared-itemspacing-2,2px)] self-start pt-[var(--prot-shared-paddingtop-8,8px)] pb-[var(--prot-shared-paddingbottom-8,8px)] whitespace-nowrap ${isHighlighted ? 'bg-[var(--prot-color-surface-canvas)] dark:bg-[var(--prot-dark-background-secondary)]' : ''}`}>
                                    <span className={`font-bold ${captionClassName} ${isHighlighted ? 'text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]' : 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]'}`}>{weekday}</span>
                                    {/* 날짜(14px 글자, 20px 줄)는 그 주 날짜를 받은 뒤에 그린다. 받는 동안에는 막대, 받지 못하면(센터 없음, 실패) 빈 자리다 */}
                                    {dates === null ? (
                                        <span className="py-[3px]">{isWeekLoading ? <Skeleton className="h-[14px] w-[16px] rounded-[4px]"/> : <span className="block h-[14px]"/>}</span>
                                    ) : (
                                        <span className={`font-extrabold text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${isHighlighted ? 'text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]' : 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]'}`}>{getMonthDayWeekday(dates[index]).day}</span>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {/* 시간 줄. Figma 는 줄(28px) 위쪽 25.43px 만 칸(세로 선, 강조 바탕)이고 그 아래가 비어 있어 줄마다 세로 선이 끊겨 보인다 */}
                    {/* 21시부터 24시까지 4줄만 칸 높이 26px 에 선 자리가 다르게(22, 23시 위아래 선) 그려져 있어, 많은 쪽(6~20시) 모양으로 통일했다 */}
                    <div>
                        {hours.map(hour => (
                            <div key={hour} className={`${gridColumnsClassName} h-[28px] border-b-[0.571px] last:border-b-0 ${lineClassName}`}>
                                <span className={`h-[25.43px] pt-[var(--prot-shared-paddingtop-2,2px)] pr-[var(--prot-shared-paddingright-4,4px)] text-right font-normal whitespace-nowrap text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)] ${captionClassName}`}>{hour}</span>
                                {weekdayLabels.map((weekday, index) => (
                                    <div key={weekday} className={`h-[25.43px] border-l-[0.571px] ${lineClassName} ${isToday(index) ? 'bg-[var(--prot-color-brand-primary-alpha-2)] dark:bg-[var(--prot-dark-surface-elevated)]' : ''}`}/>
                                ))}
                            </div>
                        ))}
                    </div>

                    {/* 가능, 마감 칸. 세로 자리와 높이는 시간으로 계산한 값이라 style 로 준다 */}
                    {/* 가로는 Figma 가 정수 px 자리(폭 39~42px)에 그려서 열마다 1px 안쪽으로 달라, 열 안쪽 여백 하나로 맞춘다 (가능 칸 2px, 마감 칸 3px) */}
                    {isWeekLoading && (
                        <div className={`pointer-events-none absolute inset-x-0 top-[56.571px] bottom-0 ${gridColumnsClassName}`}>
                            {skeletonSlots.map(slot => (
                                <div key={slot.dayIndex} style={getSlotStyle(slot.startTime, slot.endTime)} className={`row-start-1 mx-[2px] self-start ${columnClassNames[slot.dayIndex]}`}>
                                    <Skeleton className="size-full rounded-[var(--prot-shared-cornerradius-6,6px)]"/>
                                </div>
                            ))}
                        </div>
                    )}
                    {week !== undefined && (
                        <div className={`pointer-events-none absolute inset-x-0 top-[56.571px] bottom-0 ${gridColumnsClassName}`}>
                            {week.availabilities.map(availability => {
                                const slotStyle = getSlotStyle(availability.start_time, availability.end_time);
                                if (slotStyle === null) return null;

                                return (
                                    <button
                                        key={`available-${availability.date}-${availability.start_time}`}
                                        type="button"
                                        aria-haspopup="dialog"
                                        aria-label={`${formatMonthDay(availability.date)} ${availability.start_time} ~ ${availability.end_time} 가능시간 수정`}
                                        // 서버가 아직 예전이면 id 가 없어 누르지 못한다
                                        disabled={availability.id === undefined}
                                        onClick={() => {
                                            setEditing(availability);
                                            setIsEditOpen(true);
                                        }}
                                        style={slotStyle}
                                        className={`pointer-events-auto cursor-pointer row-start-1 mx-[2px] self-start rounded-[var(--prot-shared-cornerradius-6,6px)] border border-dashed border-[var(--prot-color-status-success-alpha-53)] bg-[var(--prot-color-status-success-alpha-12)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-feedback-successSurface)] ${getColumnClassName(availability.date)}`}
                                    />
                                );
                            })}
                            {/* 마감 칸은 가능 칸 위에 겹쳐 그린다. 회원 이름은 API 값이라 칸보다 길면 말줄임하고, 39분보다 짧은 수업은 칸이 글자 줄보다 낮아 칸 밖을 잘라 낸다 */}
                            {/* 칸은 누르면 수업 상세 시트를 여는 버튼이다. 겹쳐 그린 틀이 시간표 누르기를 막지 않게 pointer-events-none 이라 칸만 다시 받는다 */}
                            {/* Figma 는 금요일 칸 하나에만 붉은 그림자를 그려서 많은 쪽대로 그림자 없이 둔다 */}
                            {week.lessons.map(lesson => {
                                const slotStyle = getSlotStyle(formatTime(lesson.scheduled_started_at), getLessonEndTime(lesson));
                                if (slotStyle === null) return null;

                                return (
                                    <button
                                        key={`closed-${lesson.id}`}
                                        type="button"
                                        aria-haspopup="dialog"
                                        aria-label={`${lesson.center_user.name} 회원, ${formatMonthDay(lesson.scheduled_started_at)} ${formatTime(lesson.scheduled_started_at)} 수업`}
                                        onClick={() => lessonSheet.open(lesson)}
                                        style={slotStyle}
                                        className={`pointer-events-auto row-start-1 mx-[3px] flex min-w-0 cursor-pointer items-center justify-center self-start overflow-hidden rounded-[var(--prot-shared-cornerradius-5,5px)] bg-[var(--prot-color-brand-primary)] px-[2px] dark:bg-[var(--prot-dark-brand-primary)] ${getColumnClassName(lesson.scheduled_started_at)}`}
                                    >
                                        <span className={`min-w-0 truncate text-center font-extrabold text-[color:var(--prot-color-text-inverse)] dark:text-[color:var(--prot-dark-background-main)] ${captionClassName}`}>{lesson.center_user.name}</span>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>
            </main>

            <LessonDetailSheet {...lessonSheet.sheetProps}/>
            <AvailabilitySheet isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} availability={editing} lessons={week?.lessons}/>
        </>
    );
}
