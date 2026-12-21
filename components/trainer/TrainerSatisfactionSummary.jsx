'use client';

import {useEffect} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import Skeleton from "@/components/app/Skeleton";
import {bodySmallClassName, primaryTextClassName} from "@/components/trainer/trainerClassNames";
import useTrainerSatisfactionQuery, {trainerSatisfactionQueryKey} from "@/hooks/useTrainerSatisfactionQuery";
import trainerSatisfactionApi from "@/lib/api/trainer/trainerSatisfactionApi";
import {FormatSatisfactionKeyword, SatisfactionKeyword} from "@/enums/types";
import {TOP_KEYWORD_COUNT} from "@/lib/util/constants";
import {formatNumber} from "@/lib/util/utils";

const cardClassName = 'mx-[20px] rounded-[18px] border border-[var(--prot-color-supporting-e6e8ec)] bg-[var(--prot-color-surface-default)] pt-[18px] pr-[19px] pb-[19px] pl-[19px] dark:border-[#383838] dark:bg-[#202020]';

const secondaryTextClassName = 'text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const cardTitleClassName = `font-bold text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] ${secondaryTextClassName}`;

const keywordListClassName = 'mt-[16px] flex flex-col gap-[14px]';

const keywordRowClassName = 'flex items-center justify-between gap-[12px]';

const keywordBarTrackClassName = 'mt-[6px] h-[6px] overflow-hidden rounded-[100px] bg-[var(--prot-color-supporting-efefef)] dark:bg-[#383838]';

const SKELETON_KEYWORD_COUNT = Object.keys(SatisfactionKeyword).length;

const getKeywordPercent = (count, satisfiedUserCount) => (satisfiedUserCount === 0 ? 0 : count / satisfiedUserCount * 100);

export default function TrainerSatisfactionSummary() {
    const queryClient = useQueryClient();
    const {data: satisfaction, isLoading, isError} = useTrainerSatisfactionQuery();

    const {mutate: checkSatisfaction} = useMutation({
        mutationFn: () => trainerSatisfactionApi.check(),
        onSuccess: () => queryClient.invalidateQueries({queryKey: trainerSatisfactionQueryKey}),
    });

    useEffect(() => {
        checkSatisfaction();
    }, [checkSatisfaction]);

    return (
        <>
            {!isError && (
                <>
                    <section aria-busy={isLoading || undefined} className={`mt-[40px] ${cardClassName}`}>
                        <h2 className={cardTitleClassName}>내 수업에 만족한 회원</h2>
                        {isLoading ? (
                            <div className="mt-[8px] py-[6px]">
                                <Skeleton className="h-[28px] w-[84px] rounded-[4px]"/>
                            </div>
                        ) : (
                            <p className={`mt-[8px] flex items-baseline gap-[5px] font-bold ${primaryTextClassName}`}>
                                <span className="text-[length:var(--prot-display-fontsize)] leading-[var(--prot-display-lineheight)]">{formatNumber(satisfaction.satisfied_user_count)}</span>
                                <span className="text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)]">명</span>
                            </p>
                        )}
                        <p className={`mt-[28px] font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{`회원 프로필에는 이 숫자와 많이 고른 키워드 최대 ${TOP_KEYWORD_COUNT}개(고른 회원 수 포함)가 표시돼요.`}</p>
                    </section>

                    <section aria-busy={isLoading || undefined} className={`mt-[12px] ${cardClassName}`}>
                        <h2 className={cardTitleClassName}>회원이 고른 키워드</h2>
                        {isLoading ? <KeywordCountListSkeleton/> : <KeywordCountList keywordCounts={satisfaction.keyword_counts} satisfiedUserCount={satisfaction.satisfied_user_count}/>}
                    </section>
                </>
            )}

            <h2 className={`mt-[40px] px-[20px] font-bold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>어떻게 집계하나요?</h2>
            <p className={`mt-[14px] px-[20px] font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>
                PT 종료 후 좋아요를 선택한 회원을 집계해요.
                <br/>
                같은 회원이 여러 번 응답해도 한 명으로 계산해요.
                <br/>
                좋아요를 선택한 회원이 고른 키워드도 회원 수로 집계해요.
                <br/>
                같은 회원이 같은 키워드를 여러 번 골라도 한 명으로 계산해요.
            </p>
        </>
    );
}

function KeywordCountList({keywordCounts, satisfiedUserCount}) {
    return (
        <ul className={keywordListClassName}>
            {keywordCounts.map(keywordCount => (
                <li key={keywordCount.keyword}>
                    <div className={keywordRowClassName}>
                        <span className={`min-w-0 font-semibold ${bodySmallClassName} ${primaryTextClassName}`}>{FormatSatisfactionKeyword[keywordCount.keyword]}</span>
                        <span className={`flex-none font-bold whitespace-nowrap ${bodySmallClassName} ${primaryTextClassName}`}>{`${formatNumber(keywordCount.count)}명`}</span>
                    </div>
                    <div aria-hidden="true" className={keywordBarTrackClassName}>
                        <div className="h-full rounded-[100px] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]" style={{width: `${getKeywordPercent(keywordCount.count, satisfiedUserCount)}%`}}/>
                    </div>
                </li>
            ))}
        </ul>
    );
}

function KeywordCountListSkeleton() {
    return (
        <ul className={keywordListClassName}>
            {Array.from({length: SKELETON_KEYWORD_COUNT}, (_, index) => (
                <li key={index}>
                    <div className={keywordRowClassName}>
                        <div className="py-[3px]">
                            <Skeleton className="h-[14px] w-[120px] rounded-[4px]"/>
                        </div>
                        <div className="py-[3px]">
                            <Skeleton className="h-[14px] w-[32px] rounded-[4px]"/>
                        </div>
                    </div>
                    <div className={keywordBarTrackClassName}/>
                </li>
            ))}
        </ul>
    );
}
