'use client';

import Link from "next/link";
import {useQuery} from "@tanstack/react-query";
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
import {formatMonthDayWeekday, formatTime} from "@/lib/util/utils";

// 상담 한 건. 승인 대기, 승인, 반려에 따라 칩, 제목, 결과 상자, 아래 버튼이 바뀐다. 센터 문의는 문의/건의 화면으로 간다
const views = {
    [ConsultationStatus.PENDING]: {chip: '상담 대기', title: '센터에서 신청을 확인하고 있어요', description: '아직 방문 시간이 확정되지 않았어요.', section: '신청한 상담', result: '접수 현황'},
    [ConsultationStatus.ACCEPTED]: {chip: '상담 승인', title: '상담 일정이 확정됐어요', description: '방문하시면 안내 데스크에 말씀해 주세요.', section: '예약한 상담', result: '상담 신청 결과'},
    [ConsultationStatus.REJECTED]: {chip: '상담 반려', title: '다른 시간으로 신청해 주세요', description: '신청하신 시간에는 센터 상담이 어려워요.', section: '신청한 상담', result: '상담 신청 결과'},
};

const getResultRows = ({status, center, visited_at: visitedAt, reject_reason: rejectReason}) => {
    if (status === ConsultationStatus.REJECTED) {
        return [
            {key: 'reason', label: '반려 사유', value: rejectReason},
            {key: 'visit', label: '방문 일정', value: '미확정', isHighlighted: true},
        ];
    }

    return [
        {key: 'center', label: '접수처', value: center.name},
        {key: 'visit', label: '방문 일정', value: status === ConsultationStatus.PENDING ? '확인 중' : `${formatMonthDayWeekday(visitedAt)} ${formatTime(visitedAt)}`},
    ];
};

export default function ConsultationDetail({consultationId}) {
    const {data: consultation, isLoading} = useQuery({
        queryKey: ['consultations', consultationId],
        queryFn: () => consultationsApi.show(consultationId).then(res => res.data.data),
        staleTime: 0,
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

    const view = views[consultation.status];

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

                <BookingSection title={view.result}>
                    <BookingInfoRows rows={getResultRows(consultation)}/>
                </BookingSection>
            </main>

            <BookingBottomBar>
                <Link href="/mypage/inquiry" className={bookingSecondaryButtonClassName}>센터 문의</Link>
                {consultation.status === ConsultationStatus.REJECTED
                    ? <Link href="/pt/consult" className={bookingPrimaryButtonClassName}>다시 신청</Link>
                    : <Link href="/pt/requests" className={bookingPrimaryButtonClassName}>신청 내역</Link>}
            </BookingBottomBar>
        </div>
    );
}
