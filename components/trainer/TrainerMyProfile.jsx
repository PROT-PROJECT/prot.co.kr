'use client';

import Link from "next/link";
import {useQuery} from "@tanstack/react-query";
import EmptyNotice from "@/components/app/EmptyNotice";
import {ReviewMenuButton, ReviewMenuPlaceholder} from "@/components/app/MoreDots";
import Skeleton from "@/components/app/Skeleton";
import TrainerProfileDetail, {TrainerProfileDetailSkeleton} from "@/components/app/TrainerProfileDetail";
import TrainerReviewMenuSheet from "@/components/trainer/TrainerReviewMenuSheet";
import {bodySmallClassName, captionClassName, cardClassName, primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";
import useReviewMenu from "@/hooks/useReviewMenu";
import useTrainerProfileQuery from "@/hooks/useTrainerProfileQuery";
import trainerReviewsApi from "@/lib/api/trainer/trainerReviewsApi";
import {RECENT_REVIEW_COUNT} from "@/lib/util/constants";
import {formatRelativeDate} from "@/lib/util/utils";

const recentReviewParams = {per_page: RECENT_REVIEW_COUNT};

const reviewCardClassName = `flex flex-col gap-[var(--prot-shared-itemspacing-7-139999866485596,7.14px)] p-[var(--prot-shared-paddingtop-13-571429252624512,13.571px)] ${cardClassName}`;

const reviewListClassName = 'mt-[8px] flex flex-col gap-[8px] pt-[4.01px]';

/*
 * 트레이너앱 내 프로필의 사진 카드, 이름과 만족한 회원 수, 소개, 트레이너 한마디, 자격증과 경력 (06 화면별 API 77). Figma 내 프로필_트레이너(1:8497, 다크 31:30996)
 * 프로필은 GET /api/trainer/profile (마이 카드, 프로필 편집과 같은 useTrainerProfileQuery)
 * 본문은 회원앱 트레이너 프로필, 프로필 편집 미리보기와 같은 TrainerProfileDetail 이다. 근무 중인 센터가 없는 트레이너도 열 수 있어서 그때는 사진 카드의 센터명 줄을 비운다
 * 리뷰는 수업 만족도로 바뀌어 최근 리뷰 묶음이 없어졌다 (Figma 수정본 11-27)
 * 프로필은 프로필 편집 저장이 무효화한다
 */
export default function TrainerMyProfile() {
    return (
        <>
            <TrainerProfileSummary/>
            <TrainerRecentReviews/>
        </>
    );
}

function TrainerProfileSummary() {
    const {data: profile, isLoading, isError} = useTrainerProfileQuery();

    if (isLoading) return <TrainerProfileDetailSkeleton/>;

    // 불러오기 실패 문구는 axiosInstance 가 알림으로 띄운다
    if (isError) return null;

    return <TrainerProfileDetail trainer={profile} isTrainer/>;
}

function TrainerRecentReviews() {
    const {data, isLoading, isError} = useQuery({
        queryKey: ['trainer', 'reviews', recentReviewParams],
        queryFn: () => trainerReviewsApi.index(recentReviewParams).then(response => response.data),
    });

    if (isError) return null;

    return (
        <section className="mt-[8px]">
            <div className="flex h-[31.71px] items-start justify-between gap-[12px] pl-[8px]">
                <h2 className={`mt-[7px] font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>최근 리뷰</h2>
                {isLoading ? (
                    <div className="mt-[15.72px] -mr-[1.61px] py-[3px]">
                        <Skeleton className="h-[14px] w-[64px] rounded-[4px]"/>
                    </div>
                ) : (
                    <Link href="/trainer/mypage/reviews" className={`relative mt-[15.72px] -mr-[1.61px] cursor-pointer font-bold touch-target whitespace-nowrap text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)] ${bodySmallClassName}`}>리뷰 {data.meta.total}개 →</Link>
                )}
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
                {Array.from({length: RECENT_REVIEW_COUNT}, (_, index) => (
                    <li key={index} className={reviewCardClassName}>
                        <div className="flex items-end gap-[var(--prot-shared-itemspacing-4,4px)]">
                            <div className="py-[3px]">
                                <Skeleton className="h-[14px] w-[48px] rounded-[4px]"/>
                            </div>
                            <div className="py-[3px]">
                                <Skeleton className="h-[12px] w-[32px] rounded-[4px]"/>
                            </div>
                            <ReviewMenuPlaceholder className="self-center"/>
                        </div>
                        <div className="py-[3px]">
                            <Skeleton className="h-[14px] w-[240px] max-w-full rounded-[4px]"/>
                        </div>
                    </li>
                ))}
            </ul>
        );
    }

    if (data.meta.total === 0) return <EmptyNotice className="mt-[12px] text-center">아직 받은 리뷰가 없어요</EmptyNotice>;

    return (
        <>
            <ul className={reviewListClassName}>
                {data.data.map(review => (
                    <li key={review.id} className={reviewCardClassName}>
                        <div className="flex items-end gap-[var(--prot-shared-itemspacing-4,4px)]">
                            <span className={`min-w-0 truncate font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{review.author_name}</span>
                            <span className={`flex-none font-normal whitespace-nowrap ${captionClassName} ${secondaryTextClassName}`}>{formatRelativeDate(review.created_at)}</span>
                            <ReviewMenuButton onClick={() => openReviewMenu(review)} className="self-center"/>
                        </div>
                        <p className={`font-normal wrap-anywhere whitespace-pre-line select-text ${bodySmallClassName} ${primaryTextClassName}`}>{review.content}</p>
                    </li>
                ))}
            </ul>
            <TrainerReviewMenuSheet review={menuReview} sheet={menuSheet} onSheetChange={setMenuSheet}/>
        </>
    );
}
