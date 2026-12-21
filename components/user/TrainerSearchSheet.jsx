'use client';

import {useState} from "react";
import Link from "next/link";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import SearchSheet, {KeywordHighlight, RECENT_KEYWORD_LIMIT, RecentKeywordSection, SEARCH_DELAY, SEARCH_SKELETON_ROW_COUNT, SearchResultSection, SearchSheetBar} from "@/components/app/SearchSheet";
import Skeleton from "@/components/app/Skeleton";
import useDebouncedValue from "@/hooks/useDebouncedValue";
import useRecentKeywords from "@/hooks/useRecentKeywords";
import useTrainerListQuery from "@/hooks/useTrainerListQuery";
import {closeKeyboard, formatCareerYears, getGivenNameInitial, getTotal} from "@/lib/util/utils";

const RECENT_KEYWORDS_STORAGE_KEY = 'trainer-recent-keywords';

const KEYWORD_MAX_LENGTH = 50;

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const resultListClassName = 'mt-[7px] flex flex-col gap-[8px] px-[20px]';

const resultRowClassName = 'flex h-[61.33px] items-start gap-[12px] rounded-[var(--prot-shared-cornerradius-14,14px)] pl-[12.67px]';

const resultTextColumnClassName = 'flex min-w-0 flex-1 flex-col pt-[12.33px]';

const keepPreviousSearchResults = (previousData, previousQuery) => (previousQuery && previousQuery.queryKey[1].word !== '' ? previousData : undefined);

export default function TrainerSearchSheet({isOpen, onClose, form, setForm}) {
    const [keyword, setKeyword] = useState(form.word);
    const [appliedWord, setAppliedWord] = useState(form.word);
    const {recentKeywords, addRecentKeyword, removeRecentKeyword, clearRecentKeywords} = useRecentKeywords(RECENT_KEYWORDS_STORAGE_KEY, RECENT_KEYWORD_LIMIT);
    const trimmedKeyword = keyword.trim();
    const searchedKeyword = useDebouncedValue(trimmedKeyword, SEARCH_DELAY);

    if (appliedWord !== form.word) {
        setAppliedWord(form.word);
        setKeyword(form.word);
    }

    const {data, isPending, isError, isPlaceholderData, hasNextPage, isFetchingNextPage, fetchNextPage} = useTrainerListQuery(
        {...form, word: searchedKeyword},
        {enabled: isOpen && searchedKeyword !== '', placeholderData: keepPreviousSearchResults},
    );

    const searchByKeyword = (searchedName) => {
        setForm({word: searchedName});
        setKeyword(searchedName);
        if (searchedName) addRecentKeyword(searchedName);
        onClose();
    };

    const submitKeyword = (event) => {
        event.preventDefault();
        closeKeyboard();
        searchByKeyword(trimmedKeyword);
    };

    const closeSheet = () => {
        setKeyword(form.word);
        onClose();
    };

    const cancelSearch = () => {
        setForm({word: ''});
        setKeyword('');
        onClose();
    };

    const keepSearchedKeyword = () => addRecentKeyword(searchedKeyword);

    return (
        <SearchSheet
            isOpen={isOpen}
            onClose={closeSheet}
            title="이름 검색"
            searchBar={<SearchSheetBar keyword={keyword} onKeywordChange={setKeyword} onSubmit={submitKeyword} onCancel={cancelSearch} label="이름 검색" maxLength={KEYWORD_MAX_LENGTH}/>}
        >
            <RecentKeywordSection keywords={recentKeywords} onSelect={searchByKeyword} onRemove={removeRecentKeyword} onClearAll={clearRecentKeywords}/>

            {trimmedKeyword !== '' && (
                <SearchResultSection>
                    <TrainerSearchResults
                        data={data}
                        isPending={isPending || searchedKeyword === ''}
                        isError={isError}
                        isPlaceholderData={isPlaceholderData}
                        keyword={trimmedKeyword}
                        onOpenResult={keepSearchedKeyword}
                        hasNextPage={hasNextPage}
                        isFetchingNextPage={isFetchingNextPage}
                        fetchNextPage={fetchNextPage}
                    />
                </SearchResultSection>
            )}
        </SearchSheet>
    );
}

function TrainerSearchResults({data, isPending, isError, isPlaceholderData, keyword, onOpenResult, hasNextPage, isFetchingNextPage, fetchNextPage}) {
    if (isPending) return <TrainerSearchResultsSkeleton/>;

    if (isError) return null;

    if (getTotal(data) === 0) {
        if (isPlaceholderData) return <TrainerSearchResultsSkeleton/>;

        return <EmptyNotice className="mt-[7px] px-[20px]">검색된 트레이너가 없어요</EmptyNotice>;
    }

    return (
        <>
            <ul className={resultListClassName}>
                <InfiniteList data={data} renderer={trainer => {
                    const careerYears = trainer.trainer_profile.career_years;

                    return (
                        <li key={trainer.id}>
                            <Link href={`/trainers/${trainer.id}`} onClick={onOpenResult} className={resultRowClassName}>
                                <span className="mt-[10.67px] flex size-[40px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-20,20px)] bg-[var(--prot-color-brand-primary)] p-[8px] dark:bg-[var(--prot-dark-brand-primary)]">
                                    <span className="text-center font-extrabold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:text-[color:var(--prot-dark-background-main)]">{getGivenNameInitial(trainer.name)}</span>
                                </span>
                                <span className={resultTextColumnClassName}>
                                    <span className={`truncate font-bold ${bodySmallClassName} text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`}>
                                        <KeywordHighlight text={trainer.name} keyword={keyword}/>
                                    </span>
                                    {careerYears !== null && (
                                        <span className={`mt-[3px] truncate font-normal ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{formatCareerYears(careerYears)}</span>
                                    )}
                                </span>
                            </Link>
                        </li>
                    );
                }}/>
            </ul>
            <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
        </>
    );
}

function TrainerSearchResultsSkeleton() {
    return (
        <ul aria-busy="true" className={resultListClassName}>
            {Array.from({length: SEARCH_SKELETON_ROW_COUNT}, (_, index) => (
                <li key={index} className={resultRowClassName}>
                    <Skeleton className="mt-[10.67px] size-[40px] flex-none rounded-[var(--prot-shared-cornerradius-20,20px)]"/>
                    <div className={resultTextColumnClassName}>
                        <div className="py-[3px]">
                            <Skeleton className="h-[14px] w-[56px] rounded-[4px]"/>
                        </div>
                        <div className="mt-[3px] py-[3px]">
                            <Skeleton className="h-[14px] w-[40px] rounded-[4px]"/>
                        </div>
                    </div>
                </li>
            ))}
        </ul>
    );
}
