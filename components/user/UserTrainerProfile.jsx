'use client';

import Link from "next/link";
import {useQuery} from "@tanstack/react-query";
import EmptyNotice from "@/components/app/EmptyNotice";
import TrainerProfileDetail, {TrainerProfileDetailSkeleton} from "@/components/app/TrainerProfileDetail";
import ReviewMenuSheets from "@/components/user/ReviewMenuSheets";
import TrainerReviewCard, {TrainerReviewCardSkeleton} from "@/components/user/TrainerReviewCard";
import useReviewMenu from "@/hooks/useReviewMenu";
import useTrainerQuery from "@/hooks/useTrainerQuery";
import trainersApi from "@/lib/api/trainersApi";
import {RECENT_REVIEW_COUNT} from "@/lib/util/constants";

const reviewListClassName = 'mt-[8px] flex flex-col gap-[12px]';

// trainerId: 주소의 트레이너 id
export default function UserTrainerProfile({trainerId}) {
    return (
        <>
            <TrainerProfileSummary trainerId={trainerId}/>
            <TrainerRecentReviews trainerId={trainerId}/>
        </>
    );
}

function TrainerProfileSummary({trainerId}) {
    const {data: trainer, isLoading, isError} = useTrainerQuery(trainerId);

    if (isLoading) return <TrainerProfileDetailSkeleton/>;

    // 서버가 막은 경우(이 헬스장의 트레이너가 아닙니다, 403)는 axiosInstance 가 문구를 알림으로 띄운다
    if (isError) return null;

    return <TrainerProfileDetail trainer={trainer}/>;
}

function TrainerRecentReviews({trainerId}) {
    const reviewParams = {per_page: RECENT_REVIEW_COUNT};
    const {data, isLoading, isError} = useQuery({
        queryKey: ['trainers', Number(trainerId), 'reviews', reviewParams],
        queryFn: () => trainersApi.reviews(trainerId, reviewParams, {skipAlert: true}).then(res => res.data),
    });

    if (isError) return null;

    return (
        <section className="mt-[29.43px]">
            <div className="flex h-[31.71px] items-start justify-between pr-[12px] pl-[20px]">
                <h2 className="mt-[7px] font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">최근 리뷰</h2>
                <Link href={`/trainers/${trainerId}/reviews`} className="relative mt-[15.72px] cursor-pointer font-bold touch-target whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]">전체보기</Link>
            </div>
            <TrainerRecentReviewList data={data} isLoading={isLoading}/>
        </section>
    );
}

function TrainerRecentReviewList({data, isLoading}) {
    const {menuReview, menuSheet, setMenuSheet, openReviewMenu} = useReviewMenu();

    if (isLoading) {
        return (
            <ul aria-busy="true" className={reviewListClassName}>
                {Array.from({length: RECENT_REVIEW_COUNT}, (_, index) => <TrainerReviewCardSkeleton key={index}/>)}
            </ul>
        );
    }

    if (data.meta.total === 0) {
        return <EmptyNotice className="mt-[8px] text-center">아직 리뷰가 없어요</EmptyNotice>;
    }

    return (
        <>
            <ul className={reviewListClassName}>
                {data.data.map(review => <TrainerReviewCard key={review.id} review={review} onMenuOpen={() => openReviewMenu(review)}/>)}
            </ul>
            <ReviewMenuSheets review={menuReview} sheet={menuSheet} onSheetChange={setMenuSheet}/>
        </>
    );
}
