'use client';

import {useInfiniteQuery} from "@tanstack/react-query";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import ReviewMenuSheets from "@/components/user/ReviewMenuSheets";
import TrainerReviewCard, {TrainerReviewCardSkeleton} from "@/components/user/TrainerReviewCard";
import useReviewMenu from "@/hooks/useReviewMenu";
import useTrainerQuery from "@/hooks/useTrainerQuery";
import trainersApi from "@/lib/api/trainersApi";
import {getNextPageParam, getTotal} from "@/lib/util/utils";

const SKELETON_REVIEW_COUNT = 3;

const listClassName = 'mt-[21.43px] flex flex-col gap-[12px]';

const titleClassName = 'relative -top-[0.67px] -left-[0.5px] -my-[1px] min-w-0 truncate font-semibold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

export function TrainerReviewsTitle({trainerId}) {
    const {data: trainer, isLoading, isError} = useTrainerQuery(trainerId);

    if (isLoading) {
        return (
            <div aria-busy="true" className={`${titleClassName} py-[4px]`}>
                <Skeleton className="h-[16px] w-[130px] rounded-[4px]"/>
            </div>
        );
    }

    if (isError) return null;

    return <h1 className={titleClassName}>{`${trainer.name} 트레이너 리뷰`}</h1>;
}

export default function UserTrainerReviews({trainerId}) {
    const {data, isLoading, isError, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: ['trainers', Number(trainerId), 'reviews'],
        queryFn: ({pageParam}) => trainersApi.reviews(trainerId, {page: pageParam}, {skipAlert: true}).then(res => res.data),
        initialPageParam: 1,
        getNextPageParam,
    });
    const {menuReview, menuSheet, setMenuSheet, openReviewMenu} = useReviewMenu();

    if (isLoading) {
        return (
            <ul aria-busy="true" className={listClassName}>
                {Array.from({length: SKELETON_REVIEW_COUNT}, (_, index) => <TrainerReviewCardSkeleton key={index}/>)}
            </ul>
        );
    }

    if (isError) return null;

    if (getTotal(data) === 0) {
        return <EmptyNotice className="mt-[21.43px] text-center">아직 리뷰가 없어요</EmptyNotice>;
    }

    return (
        <>
            <ul className={listClassName}>
                <InfiniteList data={data} renderer={review => <TrainerReviewCard key={review.id} review={review} onMenuOpen={() => openReviewMenu(review)}/>}/>
            </ul>
            <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
            <ReviewMenuSheets review={menuReview} sheet={menuSheet} onSheetChange={setMenuSheet}/>
        </>
    );
}
