'use client';

import {useForm} from "react-hook-form";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import ScheduleDateSelect, {ScheduleDateSelectSkeleton} from "@/components/user/ScheduleDateSelect";
import ScheduleRequestInput from "@/components/user/ScheduleRequestInput";
import ScheduleSubmitBar from "@/components/user/ScheduleSubmitBar";
import ScheduleTimeSelect from "@/components/user/ScheduleTimeSelect";
import ChoiceButton from "@/components/app/ChoiceButton";
import consultationsApi from "@/lib/api/consultationsApi";
import {ConsultationPurpose, FormatConsultationPurpose} from "@/enums/types";
import {formatMonthDayWeekday, getScheduleSelection} from "@/lib/util/utils";
import useExitFlow from "@/hooks/useExitFlow";
import useAuth from "@/hooks/useAuth";
import {showConfirm} from "@/lib/util/dialog";

// 상담신청_회원(1:6850) 의 방문 목적, 날짜 선택, 시간 선택, 요청 사항과 아래 고정 띠(선택 요약, 문의하기)
// 날짜 칸과 시간 버튼은 GET /api/consultations/available-times (오늘부터 14일, 날짜마다 신청할 수 있는 'HH:MM') 로 그린다. 시가 없는 날은 마감이다
// 신청 가능 여부는 다른 회원의 신청, 대표의 반려와 상담 시간 변경으로 바로 바뀌어 오래된 값을 쓰지 않게 staleTime 0 으로 둔다 (05 화면별 API)
// 방문 목적, 날짜, 시간, 요청 사항은 Figma 에 그려진 값(14일, 19:00, 동네 할인되나여)이 입력 예시라 고르지 않은 빈 상태로 시작한다
// 방문 목적은 상담 신청 API 의 필수 값(purpose)이라 고를 수 있게 했다. Figma 에 고른 모습이 없어 시간 버튼과 같은 세트(PROT / Controls)의 Selected 모습으로 그린다 (05 프론트 연동 때 바꿀 것, 디자인 확인 필요)
// 문의하기는 방문 목적, 날짜, 시간을 모두 골라야 누를 수 있다. 고르기 전 모습은 PROT / Button 의 Disabled 변형을 따른다
// 새로고침이나 신청 실패 뒤 다시 받은 시간에 고른 날짜나 시간이 없으면 고르지 않은 것으로 본다
// 신청하면 방금 신청한 상담의 상세로 이동한다 (개발 수정 요청서 7쪽, Figma 의 문의하기 연결은 마이피티였다)
// 신청을 마친 폼으로 기기 뒤로가기가 돌아오지 않게 지금 기록을 바꿔서 이동한다

const availableTimesQueryKey = ['consultation-available-times'];

// 상담 비용. 금액 컬럼 없이 화면 문구 무료로 둔다 (05)
const CONSULT_PRICE = '무료';

const defaultValues = {
    purpose: null,
    date: null,
    time: null,
    description: '',
};

const sectionTitleClassName = 'font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

// PROT / Button (Secondary, Medium) 틀과 고르지 않은 모습. 고른 모습은 ChoiceButton 의 Selected 모습이다
// 키보드 초점은 세트의 Focus 모습(붉은 40% 테두리, 진한 글자)이다
const purposeClassName = 'flex h-[46px] min-w-0 flex-1 cursor-pointer items-center justify-center rounded-[14px] border px-[9px] py-px whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] outline-none';

const otherPurposeClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] font-semibold text-[color:var(--prot-color-text-muted-contrast)] focus-visible:border-[rgba(245,67,54,0.4)] focus-visible:text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)] dark:focus-visible:border-[rgba(245,67,54,0.4)]';

export default function ConsultForm() {
    const exitFlow = useExitFlow('/pt/consult');
    const queryClient = useQueryClient();
    const {user} = useAuth();
    const {register, setValue, watch} = useForm({defaultValues});
    const selectedPurpose = watch('purpose');
    const selectedDate = watch('date');
    const selectedTime = watch('time');
    const description = watch('description');

    const {data: availableDays, isLoading, isError, isFetching, refetch} = useQuery({
        queryKey: availableTimesQueryKey,
        queryFn: () => consultationsApi.availableTimes().then(res => res.data.data),
        staleTime: 0,
    });

    const consultMutation = useMutation({
        mutationFn: (params) => consultationsApi.store(params),
        onSuccess: async (response) => {
            const formPath = window.location.pathname;
            queryClient.invalidateQueries({queryKey: availableTimesQueryKey});
            queryClient.invalidateQueries({queryKey: ['consultations']});
            const showsHistory = await showConfirm({title: '상담 신청을 보냈어요', description: '센터에서 신청을 확인하고 있어요.\n처리 결과는 신청 내역에서 확인해 주세요.', confirmLabel: '신청 내역 보기'});
            // 창이 떠 있는 동안 푸시를 눌러 다른 화면으로 갔으면 그 화면을 덮지 않는다
            if (window.location.pathname !== formPath) return;
            exitFlow(showsHistory ? `/pt/consult/${response.data.data.id}` : '/pt');
        },
        // 그 사이 다른 회원이 같은 시를 신청했으면 서버 문구(axios 알림) 뒤 시간을 다시 받는다
        onError: () => queryClient.invalidateQueries({queryKey: availableTimesQueryKey}),
    });

    // 실패 문구는 axiosInstance 가 알림으로 띄운다. 선택한 헬스장이 없다는 거절은 CenterGuard 가 내 정보를 다시 받은 뒤 띄우거나 센터 선택으로 보낸다
    if (isError) return null;

    // 다시 받은 시간에 고른 날짜가 마감이거나 고른 시가 없으면 고르지 않은 것으로 본다 (예약 일정과 같은 getScheduleSelection. 상담 시간 칸은 hours 다)
    const days = isLoading ? [] : availableDays.map(day => ({date: day.date, slots: day.hours}));
    const {selectedDay, times, availableTime} = getScheduleSelection(days, selectedDate, selectedTime);

    // 신청한 뒤 화면이 바뀌기 전까지 다시 누르지 않게 성공한 뒤에도 막아 둔다
    const isSubmitting = consultMutation.isPending || consultMutation.isSuccess;
    const canSubmit = selectedPurpose !== null && selectedDay !== undefined && availableTime !== null && !isSubmitting;
    // 띠 요약은 고른 것만 보여 준다 (날짜만 골랐으면 날짜만)
    const summary = [selectedDay ? formatMonthDayWeekday(selectedDay.date) : '', availableTime ?? ''].filter(Boolean).join(' ');

    const selectDate = (date) => {
        setValue('date', date);
        // 날짜를 바꾸면 고른 시를 비운다 (05 프론트 연동 때 바꿀 것)
        setValue('time', null);
    };

    const submit = async () => {
        const isConfirmed = await showConfirm({title: '센터에 상담을 신청할까요?', description: `${summary}\n${user?.center?.name ?? '센터'} 운영팀에 전달해요.`, confirmLabel: '상담 신청', cancelLabel: '수정하기'});
        if (!isConfirmed) return;

        consultMutation.mutate({
            purpose: selectedPurpose,
            visit_date: selectedDay.date,
            visit_time: availableTime,
            description,
        });
    };

    return (
        <>
            {/* Figma 는 이 영역을 안쪽 스크롤로 그렸다. 문서 스크롤로 두고, 끝까지 내렸을 때 마지막 칸이 Figma 와 같은 자리(아래 띠 위 16px)에 오게 비운다 */}
            <div className="mt-[19.34px] flex flex-col gap-[32px] px-[17px] pb-[130.67px]">
                <section className="flex flex-col gap-[12px]">
                    <h2 className={sectionTitleClassName}>방문 목적</h2>
                    {/* 목적 문구는 enum 라벨이다. '회원권 등록' 으로 띄어 쓴다 (확정된 것 연동-13, 사용자 지시 11-30) */}
                    <div role="radiogroup" aria-label="방문 목적" className="flex gap-[8px]">
                        {/* 고른 모습은 Component PROT / Controls 의 Selected 변형(31:80821, 시간 버튼 ChoiceButton 과 같은 세트)이다 */}
                        {Object.values(ConsultationPurpose).map(purpose => (
                            <ChoiceButton key={purpose} isSelected={purpose === selectedPurpose} onSelect={() => setValue('purpose', purpose)} className={purposeClassName} otherClassName={otherPurposeClassName}>
                                {FormatConsultationPurpose[purpose]}
                            </ChoiceButton>
                        ))}
                    </div>
                </section>

                {isLoading ? (
                    <ScheduleDateSelectSkeleton/>
                ) : (
                    <ScheduleDateSelect dates={days.map(day => ({date: day.date, isClosed: day.slots.length === 0}))} selectedDate={selectedDay ? selectedDay.date : null} onSelect={selectDate}/>
                )}
                <ScheduleTimeSelect times={times} selectedTime={availableTime} onSelect={time => setValue('time', time)} onRefresh={() => refetch()} isRefreshing={isFetching}/>
                <ScheduleRequestInput registration={register('description')} length={description.length}/>
            </div>

            <ScheduleSubmitBar summary={summary} price={CONSULT_PRICE} canSubmit={canSubmit} onSubmit={submit}>
                방문 상담 신청하기
            </ScheduleSubmitBar>
        </>
    );
}
