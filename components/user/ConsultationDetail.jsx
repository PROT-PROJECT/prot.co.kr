'use client';

import Link from "next/link";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import BookingLessonCard, {BookingLessonCardSkeleton} from "@/components/user/BookingLessonCard";
import {
    BookingBottomBar,
    BookingInfoRows,
    BookingPageHeader,
    BookingSection,
    BookingStatusIntro,
    BookingStatusIntroSkeleton,
    bookingBottomSpaceClassName,
    bookingContentClassName,
    bookingPrimaryButtonClassName,
    bookingSecondaryButtonClassName,
} from "@/components/user/BookingDetailParts";
import consultationsApi from "@/lib/api/consultationsApi";
import {ConsultationStatus} from "@/enums/statuses";
import {ConsultationPurposeCounselLabel} from "@/enums/types";
import useAuth from "@/hooks/useAuth";
import {formatDateTime, formatMonthDayWeekday, formatTime, isNotFoundError} from "@/lib/util/utils";
import {SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG} from "@/lib/util/constants";
import {showAlert, showConfirm} from "@/lib/util/dialog";

// 상담 한 건. 승인 대기, 승인, 반려, 취소에 따라 칩, 제목, 결과 상자, 아래 버튼이 바뀐다. 센터 문의는 문의/건의 화면으로 간다
const views = {
    [ConsultationStatus.PENDING]: {chip: '상담 대기', title: '센터에서 신청을 확인하고 있어요', description: '아직 방문 시간이 확정되지 않았어요.', section: '신청한 상담', result: '접수 현황'},
    [ConsultationStatus.ACCEPTED]: {chip: '상담 승인', title: '상담 일정이 확정됐어요', description: '방문하시면 안내 데스크에 말씀해 주세요.', section: '예약한 상담', result: '상담 신청 결과'},
    [ConsultationStatus.REJECTED]: {chip: '상담 반려', title: '다른 시간으로 신청해 주세요', description: '신청하신 시간에는 센터 상담이 어려워요.', section: '신청한 상담', result: '상담 신청 결과'},
    [ConsultationStatus.CANCELED]: {chip: '상담 취소', title: '상담 신청을 취소했어요', description: '상담이 필요하면 새로 신청해 주세요.', section: '신청한 상담', result: '접수 현황'},
};

// 센터가 답하지 않은 채 방문 시각이 지난 신청. 서버가 더 수락하지 않아(Consultation::isPast) 다시 신청하게 한다
export const isVisitPassed = ({status, visited_at: visitedAt}) => status === ConsultationStatus.PENDING && visitedAt.slice(0, 16) <= formatDateTime(new Date());
// 센터가 상담을 완료한 뒤 (completed_at). 결과 화면은 시안이 없는 예비 시안이다
const completedView = {chip: '상담 완료', title: '상담이 끝났어요', description: '센터가 남긴 내용을 확인해 주세요.', section: '받은 상담', result: '상담 신청 결과'};
const passedView = {chip: '미승인', title: '신청 시간이 지났어요', description: '센터가 방문 시간까지 승인하지 않았어요.', section: '신청한 상담', result: '접수 현황'};

const getResultRows = ({status, center, visited_at: visitedAt, reject_reason: rejectReason, created_at: createdAt}, isPassed) => {
    const createdRow = {key: 'created', label: '신청 일시', value: `${formatMonthDayWeekday(createdAt)} ${formatTime(createdAt)}`};

    if (status === ConsultationStatus.REJECTED) {
        return [
            createdRow,
            {key: 'reason', label: '반려 사유', value: rejectReason},
            {key: 'visit', label: '방문 일정', value: '미확정', isHighlighted: true},
        ];
    }

    if (status === ConsultationStatus.CANCELED) {
        return [createdRow, {key: 'center', label: '접수처', value: center.name}, {key: 'visit', label: '방문 일정', value: '취소', isHighlighted: true}];
    }

    return [
        createdRow,
        {key: 'center', label: '접수처', value: center.name},
        {key: 'visit', label: '방문 일정', value: status === ConsultationStatus.PENDING ? (isPassed ? '미확정' : '확인 중') : `${formatMonthDayWeekday(visitedAt)} ${formatTime(visitedAt)}`, isHighlighted: isPassed},
    ];
};

export default function ConsultationDetail({consultationId}) {
    const {user: me} = useAuth();
    const {data: consultation, isLoading} = useQuery({
        queryKey: ['consultations', consultationId],
        queryFn: () => consultationsApi.show(consultationId).then(res => res.data.data),
        staleTime: 0,
    });

    // 거절 문구(센터가 이미 처리함 등)는 axiosInstance 가 띄운다. 성공이든 실패든 다시 받아 지금 상태를 그린다
    const queryClient = useQueryClient();
    const cancelMutation = useMutation({
        mutationFn: () => consultationsApi.cancel(consultationId, SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG),
        networkMode: 'always',
        onError: (error) => {
            if (isNotFoundError(error)) showAlert({title: '지금은 취소할 수 없어요', description: '센터에 문의해 주세요.'});
        },
        onSettled: () => queryClient.invalidateQueries({queryKey: ['consultations']}),
    });

    const header = <BookingPageHeader title="상담 신청 상세" fallbackHref="/pt/requests"/>;

    if (isLoading) {
        return (
            <div aria-busy="true">
                {header}
                <div className={bookingContentClassName}>
                    <BookingStatusIntroSkeleton/>
                    <BookingLessonCardSkeleton/>
                </div>
            </div>
        );
    }

    // 실패 문구는 axiosInstance 가 띄운다
    if (consultation === undefined) return header;

    const isPassed = isVisitPassed(consultation);
    // 결과를 나중에 적기로 한 상담은 아직 읽을 내용이 없다
    const finishedView = consultation.result ? completedView : {...completedView, description: '센터가 아직 상담 결과를 적지 않았어요.'};
    const view = isPassed ? passedView : consultation.completed_at ? finishedView : views[consultation.status];
    // 아래 버튼은 모두 지금 센터 화면이라, 다른 센터의 상담(알림으로 열 수 있다)에는 두지 않는다
    const isCurrentCenter = consultation.center.id === me?.center?.id;
    const isCancelable = consultation.status === ConsultationStatus.PENDING && !isPassed;

    const cancel = async () => {
        const isConfirmed = await showConfirm({
            title: '상담 신청을 취소할까요?',
            description: `${formatMonthDayWeekday(consultation.visited_at)} ${formatTime(consultation.visited_at)}\n${consultation.center.name}에 예약한 상담이에요.`,
            confirmLabel: '신청 취소',
            cancelLabel: '유지하기',
        });
        if (isConfirmed) cancelMutation.mutate();
    };

    return (
        <div className={bookingBottomSpaceClassName}>
            {header}

            <main className={bookingContentClassName}>
                <BookingStatusIntro chip={{label: view.chip, tone: 'neutral'}} title={view.title} description={view.description}/>

                <BookingSection title={view.section}>
                    <BookingLessonCard
                        initial={consultation.center.name.slice(0, 1)}
                        trainerName={consultation.center.name}
                        centerName={consultation.center.name}
                        subtitle={ConsultationPurposeCounselLabel[consultation.purpose]}
                        dateLabel={formatMonthDayWeekday(consultation.visited_at)}
                        timeLabel={formatTime(consultation.visited_at)}
                        productLabel="방문 목적"
                        productName={ConsultationPurposeCounselLabel[consultation.purpose]}
                    />
                </BookingSection>

                {consultation.result && <BookingSection title="상담 결과">
                    <p className="whitespace-pre-wrap wrap-anywhere text-[14px] leading-[21px]">{consultation.result}</p>
                </BookingSection>}

                <BookingSection title={view.result}>
                    <BookingInfoRows rows={getResultRows(consultation, isPassed)}/>
                </BookingSection>

                {/* 시안에는 취소 확인 창(1836:26151)만 있고 여는 버튼이 없어, 아래 두 버튼은 두고 본문 끝에 글자 버튼을 둔다 */}
                {isCancelable && <button type="button" onClick={cancel} disabled={cancelMutation.isPending} className="mx-auto mt-[20px] block cursor-pointer touch-target text-[14px] leading-[17px] text-[color:var(--prot-light-text-secondary)] underline underline-offset-4 disabled:cursor-default dark:text-[color:var(--prot-dark-text-secondary)]">신청 취소</button>}
            </main>

            {isCurrentCenter && <BookingBottomBar>
                <Link href="/mypage/inquiry" className={bookingSecondaryButtonClassName}>센터 문의</Link>
                {consultation.status === ConsultationStatus.REJECTED || consultation.status === ConsultationStatus.CANCELED || isPassed
                    ? <Link href="/pt/consult" className={bookingPrimaryButtonClassName}>다른 시간으로 신청</Link>
                    : <Link href="/pt/requests" className={bookingPrimaryButtonClassName}>신청 내역</Link>}
            </BookingBottomBar>}
        </div>
    );
}
