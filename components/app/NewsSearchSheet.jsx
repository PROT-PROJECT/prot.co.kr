'use client';

import {useEffect, useState} from "react";
import {keepPreviousData, useInfiniteQuery} from "@tanstack/react-query";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import PostRow from "@/components/app/PostRow";
import {NewsPostRows, NewsPostRowsSkeleton} from "@/components/app/NewsPostList";
import SearchSheet, {KeywordHighlight, RECENT_KEYWORD_LIMIT, RecentKeywordSection, SEARCH_DELAY, SEARCH_SKELETON_ROW_COUNT, SearchResultSection, SearchSheetBar} from "@/components/app/SearchSheet";
import useDebouncedValue from "@/hooks/useDebouncedValue";
import useRecentKeywords from "@/hooks/useRecentKeywords";
import {noticeSources} from "@/lib/api/noticeSources";
import {closeKeyboard, formatMonthDay, getNextPageParam, getTotal} from "@/lib/util/utils";

const RECENT_KEYWORDS_STORAGE_KEYS = {user: 'news-recent-keywords', trainer: 'trainer-news-recent-keywords'};

const KEYWORD_MAX_LENGTH = 500;

const resultListClassName = 'mt-[7px] px-[20px]';

export default function NewsSearchSheet({variant, isOpen, onClose, form, setForm, enabled}) {
    const source = noticeSources[variant];
    const [keyword, setKeyword] = useState(form.search_word);
    const {recentKeywords, addRecentKeyword, removeRecentKeyword, clearRecentKeywords} = useRecentKeywords(RECENT_KEYWORDS_STORAGE_KEYS[variant], RECENT_KEYWORD_LIMIT);
    const trimmedKeyword = keyword.trim();
    const searchedKeyword = useDebouncedValue(trimmedKeyword, SEARCH_DELAY);
    const params = {word: searchedKeyword};

    const urlKeyword = isOpen ? searchedKeyword : '';
    useEffect(() => {
        if (form.search_word !== urlKeyword) setForm({search_word: urlKeyword});
    }, [form.search_word, urlKeyword, setForm]);

    const {data, isPending, isError, isPlaceholderData, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: [...source.queryKey, params],
        queryFn: ({pageParam}) => source.api.index({...params, page: pageParam}).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
        enabled: enabled && isOpen && searchedKeyword !== '',
        placeholderData: keepPreviousData,
    });

    const submitKeyword = (event) => {
        event.preventDefault();
        closeKeyboard();
        if (trimmedKeyword) addRecentKeyword(trimmedKeyword);
    };

    const selectRecentKeyword = (recentKeyword) => {
        setKeyword(recentKeyword);
        addRecentKeyword(recentKeyword);
    };

    const cancelSearch = () => {
        setKeyword('');
        onClose();
    };

    const keepSearchedKeyword = () => addRecentKeyword(searchedKeyword);

    return (
        <SearchSheet
            isOpen={isOpen}
            onClose={onClose}
            title="소식 검색"
            searchBar={<SearchSheetBar keyword={keyword} onKeywordChange={setKeyword} onSubmit={submitKeyword} onCancel={cancelSearch} label="소식 제목 검색" placeholder="제목 검색" maxLength={KEYWORD_MAX_LENGTH}/>}
        >
            <RecentKeywordSection keywords={recentKeywords} onSelect={selectRecentKeyword} onRemove={removeRecentKeyword} onClearAll={clearRecentKeywords}/>

            {trimmedKeyword !== '' && (
                <SearchResultSection>
                    <NewsSearchResults
                        data={data}
                        isPending={isPending || searchedKeyword === ''}
                        isError={isError}
                        isPlaceholderData={isPlaceholderData}
                        keyword={trimmedKeyword}
                        source={source}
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

function NewsSearchResults({data, isPending, isError, isPlaceholderData, keyword, source, onOpenResult, hasNextPage, isFetchingNextPage, fetchNextPage}) {
    if (isPending) return <NewsPostRowsSkeleton rowCount={SEARCH_SKELETON_ROW_COUNT} listClassName={resultListClassName}/>;

    if (isError) return null;

    if (getTotal(data) === 0) {
        if (isPlaceholderData) return <NewsPostRowsSkeleton rowCount={SEARCH_SKELETON_ROW_COUNT} listClassName={resultListClassName}/>;

        return <EmptyNotice className="mt-[7px] px-[20px]">검색된 소식이 없어요</EmptyNotice>;
    }

    return (
        <>
            <NewsPostRows listClassName={resultListClassName}>
                <InfiniteList data={data} renderer={notice => (
                    <li key={notice.id}>
                        <PostRow post={{type: notice.type, title: <KeywordHighlight text={notice.title} keyword={keyword}/>, date: formatMonthDay(notice.published_at)}} href={`${source.newsHref}/${notice.id}`} onClick={onOpenResult}/>
                    </li>
                )}/>
            </NewsPostRows>
            <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
        </>
    );
}
