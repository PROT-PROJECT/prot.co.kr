'use client';

import {useInfiniteQuery} from "@tanstack/react-query";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import ReviewManageCard, {ReviewManageCardSkeleton} from "@/components/trainer/ReviewManageCard";
import TrainerReviewMenuSheet from "@/components/trainer/TrainerReviewMenuSheet";
import useQueryForm from "@/hooks/useQueryForm";
import useReviewMenu from "@/hooks/useReviewMenu";
import useTrainerReviewSummaryQuery from "@/hooks/useTrainerReviewSummaryQuery";
import trainerReviewsApi from "@/lib/api/trainer/trainerReviewsApi";
import {REVIEW_TAB_LABELS} from "@/lib/util/constants";
import {getNextPageParam, getTotal} from "@/lib/util/utils";

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const tabClassName = `mx-[3px] flex h-[29.33px] min-w-0 cursor-pointer items-start justify-center rounded-[9px] pt-[5px] whitespace-nowrap ${captionClassName}`;
const selectedTabClassName = `bg-[var(--prot-color-surface-default)] font-extrabold drop-shadow-[0px_1px_1.5px_rgba(0,0,0,0.06)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none ${primaryTextClassName}`;
const otherTabClassName = `font-semibold ${secondaryTextClassName}`;

const listClassName = 'mx-[20px] mt-[16.67px] flex flex-col gap-[8px]';

const tabs = [
    {value: '', label: '전체', countKey: 'total'},
    {value: 'waiting', label: REVIEW_TAB_LABELS.waiting, countKey: 'waiting_count'},
    {value: 'replied', label: REVIEW_TAB_LABELS.replied, countKey: 'replied_count'},
    {value: 'private', label: REVIEW_TAB_LABELS.private, countKey: 'private_count'},
];

const skeletonReviewCount = 2;

const formatTabLabel = (tab, summary) => (summary === undefined ? tab.label : `${tab.label} ${summary[tab.countKey]}`);

export default function ReviewBoard() {
    const {form, setForm} = useQueryForm({tab: ''});
    const selectedTabKey = tabs.some(tab => tab.value === form.tab) ? form.tab : '';
    const params = {tab: selectedTabKey};
    const {data: summary} = useTrainerReviewSummaryQuery();

    return (
        <>
            <div role="tablist" className="mx-[20px] mt-[28.144px] grid h-[37.33px] grid-cols-4 rounded-[var(--prot-shared-cornerradius-12,12px)] bg-[var(--prot-color-surface-canvas)] px-[1px] py-[4px] dark:bg-[var(--prot-dark-background-secondary)]">
                {tabs.map(tab => {
                    const isSelected = tab.value === selectedTabKey;
                    return (
                        <button key={tab.value} type="button" role="tab" aria-selected={isSelected} onClick={() => setForm({tab: tab.value})} className={`${tabClassName} ${isSelected ? selectedTabClassName : otherTabClassName}`}>
                            <span className="min-w-0 truncate">{formatTabLabel(tab, summary)}</span>
                        </button>
                    );
                })}
            </div>

            <ReviewList params={params}/>
        </>
    );
}

function ReviewList({params}) {
    const {menuReview, menuSheet, setMenuSheet, openReviewMenu} = useReviewMenu();
    const {data, isLoading, isError, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: ['trainer', 'reviews', params],
        queryFn: ({pageParam}) => trainerReviewsApi.index({...params, page: pageParam}).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
    });

    if (isLoading) {
        return (
            <ul aria-busy="true" className={listClassName}>
                {Array.from({length: skeletonReviewCount}, (_, index) => <ReviewManageCardSkeleton key={index}/>)}
            </ul>
        );
    }

    if (isError) return null;

    if (getTotal(data) === 0) {
        const isFiltered = params.tab !== '';
        return <EmptyNotice className="mx-[20px] mt-[24px] text-center">{isFiltered ? '조건에 맞는 리뷰가 없어요' : '아직 받은 리뷰가 없어요'}</EmptyNotice>;
    }

    return (
        <>
            <ul className={listClassName}>
                <InfiniteList data={data} renderer={(review) => <ReviewManageCard key={review.id} review={review} onMenuOpen={() => openReviewMenu(review)}/>}/>
            </ul>
            <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
            <TrainerReviewMenuSheet review={menuReview} sheet={menuSheet} onSheetChange={setMenuSheet}/>
        </>
    );
}
