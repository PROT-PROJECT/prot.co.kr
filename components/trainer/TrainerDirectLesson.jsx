'use client';

import {useState} from "react";
import {useRouter} from "next/navigation";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import BackButton from "@/components/app/BackButton";
import {nativePickerClassName} from "@/components/app/inputClassNames";
import TrainerDialog, {useTrainerDialog} from "@/components/trainer/TrainerDialog";
import {formatTrainerHour} from "@/components/trainer/trainerBookingFormat";
import {bodySmallClassName, cardClassName, headerTitleClassName, primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";
import useGoBack from "@/hooks/useGoBack";
import trainerUsersApi from "@/lib/api/trainer/trainerUsersApi";
import {formatMinutesOfDay, getMonthDayWeekday} from "@/lib/util/utils";

// 서버가 주는 거절 문구 가운데 Figma 에 모달이 있는 두 가지 (2186:56748 시간 중복, 2186:56766 회차 부족)
const OVERLAPPING_MESSAGE = '같은 시간에 다른 수업이 있습니다.';
const NO_REMAINING_MESSAGE = '남은 횟수가 없습니다.';

const rowClassName = `p-[14px] ${cardClassName}`;
const fieldClassName = `mt-[6px] w-full rounded-[14px] border border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-transparent p-[12px] dark:border-[var(--prot-dark-border-control)]`;

// startedAt: datetime-local 값 'YYYY-MM-DDTHH:mm' → '5월 14일 목요일 19:00–20:00'
const describeSchedule = (startedAt, lessonMinutes) => {
    const [date, time] = startedAt.split('T');
    const {month, day, weekday} = getMonthDayWeekday(date);
    const [hour, minute] = time.split(':').map(Number);

    return `${month}월 ${day}일 ${weekday}요일 ${time}–${formatMinutesOfDay(hour * 60 + minute + lessonMinutes)}`;
};

export default function TrainerDirectLesson({centerUserId}) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const [ticketId, setTicketId] = useState(null);
    const [startedAt, setStartedAt] = useState('');
    const [memo, setMemo] = useState('');
    const {openDialog, dialogProps} = useTrainerDialog();

    const {data} = useQuery({
        queryKey: ['trainer', 'direct-lesson', centerUserId],
        queryFn: async () => (await trainerUsersApi.directLessonOptions(centerUserId)).data.data,
        // 회원이 방금 서명했을 수 있어 화면을 열 때마다 다시 받는다
        staleTime: 0,
    });
    const ticket = data?.tickets.find(row => row.id === ticketId) ?? data?.tickets.find(row => !row.is_unsigned) ?? data?.tickets[0];
    // 회원 상세를 replace 로 다시 열면 기록에 같은 화면이 두 번 남아 뒤로가기를 두 번 눌러야 한다
    const goBack = useGoBack(`/trainer/users/${centerUserId}`);

    const storeMutation = useMutation({
        // 보낸 시각은 변수로 넘긴다. 요청 중에 날짜 칸을 비워도 거절 안내가 보낸 값을 쓴다
        mutationFn: (sentStartedAt) => trainerUsersApi.storeDirectLesson(centerUserId, {
            pt_ticket_id: ticket.id,
            scheduled_started_at: `${sentStartedAt.replace('T', ' ')}:00`,
            memo: memo.trim() || null,
        }, {skipAlertMessages: [OVERLAPPING_MESSAGE, NO_REMAINING_MESSAGE]}),
        onSuccess: () => queryClient.invalidateQueries({queryKey: ['trainer']}),
        onError: (error, sentStartedAt) => {
            const message = error.response?.data?.message;

            if (message === OVERLAPPING_MESSAGE) {
                const [date, time] = sentStartedAt.split('T');
                const {month, day} = getMonthDayWeekday(date);
                openDialog({
                    title: '다른 수업과 시간이 겹쳐요',
                    description: `${month}월 ${day}일 ${formatTrainerHour(time)}에는 이미 확정된 수업이 있어요.\n다른 시간을 선택해 주세요.`,
                    confirmLabel: '시간 변경',
                    cancelLabel: '취소',
                    onConfirm: () => setStartedAt(''),
                });
            }

            if (message === NO_REMAINING_MESSAGE) openDialog({
                title: '등록할 수 있는 회차가 없어요',
                description: `남은 PT ${ticket.remaining_count}회가 모두 예약됐어요.\n대기 중인 신청과 확정 수업을 확인해 주세요.`,
                confirmLabel: '예약 내역 보기',
                cancelLabel: '닫기',
                onConfirm: () => router.push('/trainer/schedule'),
            });
        },
    });

    return (
        <div className={`pb-[120px] ${bodySmallClassName} ${primaryTextClassName}`}>
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[20px] pt-[12px]">
                <BackButton fallbackHref={`/trainer/users/${centerUserId}`} className="mt-[1px]"/>
                <h1 className={`font-semibold ${headerTitleClassName}`}>수업 직접 등록</h1>
            </header>

            {data && (
                <main className="mt-[20px] flex flex-col gap-[12px] px-[20px]">
                    <div>
                        <h2 className="font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)]">{data.member_name} 회원</h2>
                        {ticket && <p className={secondaryTextClassName}>{`${data.center_name} · ${ticket.name} ${ticket.lesson_minutes}분`}</p>}
                    </div>
                    {!ticket && <p>등록할 수 있는 PT 이용권이 없어요</p>}
                    {data.tickets.length > 1 && (
                        <label className="font-bold">이용권
                            <select value={ticket.id} onChange={event => setTicketId(Number(event.target.value))} className={fieldClassName}>
                                {data.tickets.map(row => <option key={row.id} value={row.id}>{row.is_unsigned ? `${row.name} (서명 필요)` : row.name}</option>)}
                            </select>
                        </label>
                    )}
                    {ticket?.is_unsigned === 1 && <p className="font-bold text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-brand-primary)]">회원이 계약서에 서명한 뒤 등록할 수 있어요.</p>}
                    {ticket && !ticket.is_unsigned && <>
                        <label className={`relative block ${rowClassName}`}>
                            <span className="flex justify-between gap-[12px] font-bold"><span>날짜와 시간</span><span>{startedAt === '' ? '선택' : '변경'} ›</span></span>
                            <span className={`mt-[2px] block ${secondaryTextClassName}`}>{startedAt === '' ? '날짜와 시간을 선택해 주세요' : describeSchedule(startedAt, ticket.lesson_minutes)}</span>
                            <input type="datetime-local" aria-label="날짜와 시간" step={600} value={startedAt} onChange={event => setStartedAt(event.target.value)} onClick={event => event.currentTarget.showPicker?.()} className={nativePickerClassName}/>
                        </label>
                        <div className={rowClassName}>
                            <p className="flex justify-between font-bold"><span>남은 PT {ticket.remaining_count}회</span><span>등록 가능 {ticket.bookable_count}회</span></p>
                            <p className={secondaryTextClassName}>대기·확정 수업 {Math.max(0, ticket.remaining_count - ticket.bookable_count)}회를 제외했어요.</p>
                        </div>
                        <label className="font-bold">수업 메모 (선택)
                            <textarea rows={3} maxLength={300} value={memo} onChange={event => setMemo(event.target.value)} className={`font-normal ${fieldClassName}`}/>
                        </label>
                        <p className={secondaryTextClassName}>건강정보는 여기에 적지 마세요.</p>
                    </>}
                </main>
            )}

            <div className="fixed inset-x-0 bottom-0 mx-auto grid max-w-[var(--app-max-width)] grid-cols-[145fr_197fr] gap-[8px] bg-[var(--prot-color-surface-default)] px-[20px] pt-[12px] pb-[calc(16px+env(safe-area-inset-bottom))] dark:bg-[var(--prot-dark-background-main)]">
                <button type="button" onClick={goBack} className="h-[48px] min-w-0 cursor-pointer rounded-full border border-[var(--prot-color-supporting-0f172a-alpha-7)] font-bold dark:border-[var(--prot-dark-border-default)]">취소</button>
                <button type="button" onClick={() => storeMutation.mutate(startedAt, {onSuccess: goBack})} disabled={!ticket || ticket.is_unsigned === 1 || startedAt === '' || storeMutation.isPending} className="h-[48px] min-w-0 cursor-pointer rounded-full bg-[var(--prot-color-brand-primary)] font-bold text-white disabled:cursor-default disabled:opacity-40 dark:bg-[var(--prot-dark-brand-primary)]">수업 등록하기</button>
            </div>
            <TrainerDialog {...dialogProps}/>
        </div>
    );
}
