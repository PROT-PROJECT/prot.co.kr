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

// 두 앱 소식의 제목 검색 바텀시트. 소식 검색 시안이 Figma 에 없어 회원앱 트레이너 이름 검색(1:8116)과 같은 모양(SearchSheet)을 쓴다 (사용자 지시 11-26)
// 결과는 소식 목록 API(회원 GET /api/notices, 트레이너 GET /api/trainer/notices, 13)에 입력한 제목 검색어(word)만 넣어 부른다. 분류(type)를 넣지 않아 공지와 이벤트가 같이 게시 시각 역순으로 온다
// 결과 행은 소식 목록과 같은 게시글 행(PostRow)이고 누르면 게시글 상세로 간다. 제목에서 검색어와 맞는 부분만 강조한다
// 열려 있는 동안 부른 검색어를 주소(?search_word=)에 둔다. 게시글을 보고 뒤로 돌아오면 같은 검색어로 시트가 열린 채 돌아온다 (NewsSearch). 목록 탭의 검색어(?word=)와 다른 키라 뒤 목록은 거르지 않는다
// 결과는 입력을 멈추면 부른다. 키보드의 검색(엔터)은 키보드를 내리고 검색어를 최근 검색에 남긴다
// 손잡이, 딤, 끌어내리기, 기기 뒤로가기로 닫으면 입력한 검색어를 남겨 다시 열면 이어서 보고, 취소는 검색어를 지우고 닫는다

// 최근 검색어 저장 키. 회원앱 소식과 트레이너앱 헬스장 소식을 따로 남긴다
// 남겨 두는 수, 결과를 부르기까지 기다리는 시간, 받기 전 행 수는 트레이너 이름 검색과 같다 (SearchSheet)
const RECENT_KEYWORDS_STORAGE_KEYS = {user: 'news-recent-keywords', trainer: 'trainer-news-recent-keywords'};

// 제목 검색어 최대 길이. 소식 목록 API 가 word 를 500자까지 받는다 (백엔드 NoticeRequest appIndexRules 의 max:500)
const KEYWORD_MAX_LENGTH = 500;

const resultListClassName = 'mt-[7px] px-[20px]';

// variant: 'user', 'trainer' (noticeSources), isOpen: 열림 여부, onClose: 닫기
// form, setForm: 주소 조건 (NewsSearch 의 useQueryForm, search_word)
// enabled: 결과를 부를 수 있는지 (트레이너앱은 지금 센터를 서버 값으로 맞춘 뒤에 부른다)
export default function NewsSearchSheet({variant, isOpen, onClose, form, setForm, enabled}) {
    const source = noticeSources[variant];
    const [keyword, setKeyword] = useState(form.search_word);
    const {recentKeywords, addRecentKeyword, removeRecentKeyword, clearRecentKeywords} = useRecentKeywords(RECENT_KEYWORDS_STORAGE_KEYS[variant], RECENT_KEYWORD_LIMIT);
    const trimmedKeyword = keyword.trim();
    const searchedKeyword = useDebouncedValue(trimmedKeyword, SEARCH_DELAY);
    const params = {word: searchedKeyword};

    // 열려 있는 동안만 부른 검색어를 주소에 둔다. 닫으면 지워서, 다른 화면에 갔다가 뒤로가기로 돌아와도 닫은 시트가 다시 열리지 않는다
    // 주소 값과 같으면 쓰지 않는다. 소식 화면을 열 때마다 주소를 다시 쓰지 않게 한다
    const urlKeyword = isOpen ? searchedKeyword : '';
    useEffect(() => {
        if (form.search_word !== urlKeyword) setForm({search_word: urlKeyword});
    }, [form.search_word, urlKeyword, setForm]);

    // 시트는 닫혀도 그려져 있어서 열려 있고 입력한 검색어가 있을 때만 부른다. 새 검색어의 결과를 받는 동안 이전 검색어의 결과를 남긴다
    // 대표가 글을 올려도 이 기기에서 무효화할 쿼리가 없어 소식 목록처럼 기본 staleTime(30초)을 따른다
    const {data, isPending, isError, isPlaceholderData, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: [...source.queryKey, params],
        queryFn: ({pageParam}) => source.api.index({...params, page: pageParam}).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
        enabled: enabled && isOpen && searchedKeyword !== '',
        placeholderData: keepPreviousData,
    });

    // 결과가 키보드에 가리지 않게 키보드를 내린다
    const submitKeyword = (event) => {
        event.preventDefault();
        closeKeyboard();
        if (trimmedKeyword) addRecentKeyword(trimmedKeyword);
    };

    // 그 검색어로 다시 찾고 최근 검색 맨 앞으로 올린다
    const selectRecentKeyword = (recentKeyword) => {
        setKeyword(recentKeyword);
        addRecentKeyword(recentKeyword);
    };

    const cancelSearch = () => {
        setKeyword('');
        onClose();
    };

    // 게시글로 가기 전에 주소에 둔 검색어(searchedKeyword)를 최근 검색에 남긴다. 입력을 멈추기 전에 눌러도 돌아왔을 때 시트의 검색어와 같다
    const keepSearchedKeyword = () => addRecentKeyword(searchedKeyword);

    return (
        <SearchSheet
            isOpen={isOpen}
            onClose={onClose}
            title="소식 검색"
            heightClassName={variant === 'user' ? 'h-[calc(520px+env(safe-area-inset-bottom))]' : undefined}
            searchBar={<SearchSheetBar keyword={keyword} onKeywordChange={setKeyword} onSubmit={submitKeyword} onCancel={cancelSearch} label="소식 제목 검색" placeholder="제목 검색" maxLength={KEYWORD_MAX_LENGTH}/>}
        >
            <RecentKeywordSection keywords={recentKeywords} onSelect={selectRecentKeyword} onRemove={removeRecentKeyword} onClearAll={clearRecentKeywords}/>

            {/* 결과는 입력한 검색어가 있을 때만 보여 준다 */}
            {trimmedKeyword !== '' && (
                <SearchResultSection>
                    {/* 처음 입력한 글자를 아직 부르지 않았으면(searchedKeyword 가 빈 칸) 받기 전 자리를 그린다 */}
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

// 결과 행 목록. 입력을 멈추기 전과 첫 결과를 받기 전(isPending)은 같은 자리의 행 자리로 그린다
// keyword: 제목에서 강조할 입력한 글자, source: 받는 곳 (게시글 주소), onOpenResult: 결과 글을 눌렀을 때
// isPlaceholderData: 새 검색어의 결과를 받는 동안 이전 검색어의 결과(keepPreviousData)를 보여 주는지
function NewsSearchResults({data, isPending, isError, isPlaceholderData, keyword, source, onOpenResult, hasNextPage, isFetchingNextPage, fetchNextPage}) {
    if (isPending) return <NewsPostRowsSkeleton rowCount={SEARCH_SKELETON_ROW_COUNT} listClassName={resultListClassName}/>;

    // 실패 문구는 axiosInstance 가 알림으로 띄운다. 회원앱에서 선택한 헬스장이 없다는 거절은 CenterGuard 가 내 정보를 다시 받은 뒤 띄우거나 센터 선택으로 보낸다
    if (isError) return null;

    if (getTotal(data) === 0) {
        // 이전 검색어의 빈 결과로 새 검색어에 맞는 소식이 없다고 보이지 않게 받기 전 자리를 그린다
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
