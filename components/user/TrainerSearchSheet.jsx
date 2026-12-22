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

// 회원앱 트레이너 이름 검색 바텀시트. Figma 검색 프레임(1:8116), 다크(31:24315) 390x717.4 기준. 시트 틀, 검색 줄, 최근 검색은 소식 검색과 같이 쓰는 SearchSheet 다
// 결과는 GET /api/trainers 에 지금 목록 조건과 입력한 이름(word)을 넣어 부른다 (06 화면별 API 22). 등록한 트레이너에서 열면 목록 조건에 is_mine 1 이 들어 있다
// 키보드의 검색(엔터)이나 최근 검색어를 누르면 그 이름을 목록 조건(주소의 word)에 넣고 닫는다. 결과는 검색한 뒤의 목록과 같은 조건이라 미리 보는 목록이다
// 손잡이, 딤, 끌어내리기로 닫으면 입력하던 글자를 버리고, 취소는 이름 검색을 그만두는 것이라 검색한 이름도 지운다
// 입력칸은 검색한 이름에서 시작한다 (검색 전이면 빈 칸)
// 결과 행은 이름에서 검색어와 맞는 부분을 강조하고, 누르면 그 트레이너 프로필(1:7709, /trainers/{id})로 간다. Figma 에 연결이 없어 정한 것이다 (사용자 지시 11-27, 정해야할것 확정된 것 연동-22 일부)

// 최근 검색어 저장 키. 트레이너 전체 탐색과 등록한 트레이너가 같이 쓴다
const RECENT_KEYWORDS_STORAGE_KEY = 'trainer-recent-keywords';

// 이름 검색어 최대 길이. 트레이너 목록 API 가 word 를 50자까지 받는다 (백엔드 TrainerRequest index 의 max:50)
const KEYWORD_MAX_LENGTH = 50;

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const resultListClassName = 'mt-[7px] flex flex-col gap-[8px] px-[20px]';

const resultRowClassName = 'flex h-[61.33px] items-start gap-[12px] rounded-[var(--prot-shared-cornerradius-14,14px)] pl-[12.67px]';

const resultTextColumnClassName = 'flex min-w-0 flex-1 flex-col pt-[12.33px]';

/*
 * 새 이름의 결과를 받는 동안 보여 줄 값. 이전 결과가 이름을 넣어 부른 결과일 때만 남긴다 ('김' 에서 '이' 로 바꿀 때)
 * 이름이 빈 칸인 키는 뒤 화면 트레이너 목록과 같은 키라, 그 데이터(이름 조건 없는 목록)를 남기면 첫 글자를 넣은 뒤 결과로 보인다. 이때는 남기지 않아 받기 전 자리를 그린다
 * 파일에 하나만 두어 렌더마다 같은 함수를 넘긴다 (TanStack 은 같은 함수면 받는 동안 한 번 고른 값을 그대로 쓴다)
 */
const keepPreviousSearchResults = (previousData, previousQuery) => (previousQuery && previousQuery.queryKey[1].word !== '' ? previousData : undefined);

// isOpen: 열림 여부, onClose: 닫기
// form, setForm: 트레이너 목록 조건 (useQueryForm)
export default function TrainerSearchSheet({isOpen, onClose, form, setForm}) {
    const [keyword, setKeyword] = useState(form.word);
    const [appliedWord, setAppliedWord] = useState(form.word);
    const {recentKeywords, addRecentKeyword, removeRecentKeyword, clearRecentKeywords} = useRecentKeywords(RECENT_KEYWORDS_STORAGE_KEY, RECENT_KEYWORD_LIMIT);
    const trimmedKeyword = keyword.trim();
    const searchedKeyword = useDebouncedValue(trimmedKeyword, SEARCH_DELAY);

    // 주소의 검색어가 바뀌면(검색, 뒤로가기) 입력칸도 그 검색어로 맞춘다
    if (appliedWord !== form.word) {
        setAppliedWord(form.word);
        setKeyword(form.word);
    }

    // 시트는 닫혀도 그려져 있어서 열려 있고 입력한 이름이 있을 때만 부른다
    const {data, isPending, isError, isPlaceholderData, hasNextPage, isFetchingNextPage, fetchNextPage} = useTrainerListQuery(
        {...form, word: searchedKeyword},
        {enabled: isOpen && searchedKeyword !== '', placeholderData: keepPreviousSearchResults},
    );

    // 그 이름을 목록 조건에 넣고 닫는다. 빈 칸으로 검색하면 이름 조건을 지운다
    const searchByKeyword = (searchedName) => {
        setForm({word: searchedName});
        setKeyword(searchedName);
        if (searchedName) addRecentKeyword(searchedName);
        onClose();
    };

    // 시트가 닫히며 보이는 결과 목록이 키보드에 가리지 않게 키보드를 내린다
    const submitKeyword = (event) => {
        event.preventDefault();
        closeKeyboard();
        searchByKeyword(trimmedKeyword);
    };

    // 손잡이, 딤, 끌어내리기로 닫으면 입력하던 글자를 버리고 검색한 이름으로 되돌린다. 시트는 닫혀도 그려져있어서 되돌리지 않으면 다시 열 때 남아있다
    const closeSheet = () => {
        setKeyword(form.word);
        onClose();
    };

    const cancelSearch = () => {
        setForm({word: ''});
        setKeyword('');
        onClose();
    };

    // 프로필로 가기 전에 결과를 부른 이름(searchedKeyword)을 최근 검색에 남긴다 (소식 검색과 같다)
    const keepSearchedKeyword = () => addRecentKeyword(searchedKeyword);

    return (
        <SearchSheet
            isOpen={isOpen}
            onClose={closeSheet}
            title="이름 검색"
            searchBar={<SearchSheetBar keyword={keyword} onKeywordChange={setKeyword} onSubmit={submitKeyword} onCancel={cancelSearch} label="이름 검색" maxLength={KEYWORD_MAX_LENGTH}/>}
        >
            {/* 최근 검색어를 누르면 그 이름으로 다시 검색한다 */}
            <RecentKeywordSection keywords={recentKeywords} onSelect={searchByKeyword} onRemove={removeRecentKeyword} onClearAll={clearRecentKeywords}/>

            {/* 결과는 입력한 이름이 있을 때만 보여 준다 */}
            {trimmedKeyword !== '' && (
                <SearchResultSection>
                    {/* 처음 입력한 글자를 아직 부르지 않았으면(searchedKeyword 가 빈 칸) 빈 칸 조건의 목록이 아니라 받기 전 자리를 그린다 */}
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

// 결과 행 목록. 입력을 멈추기 전과 첫 결과를 받기 전(isPending)은 같은 자리의 상자로 그린다
// keyword: 이름에서 강조할 입력한 글자
// isPlaceholderData: 새 이름의 결과를 받는 동안 이전 이름의 결과(keepPreviousData)를 보여 주는지
// onOpenResult: 결과 행을 눌렀을 때
function TrainerSearchResults({data, isPending, isError, isPlaceholderData, keyword, onOpenResult, hasNextPage, isFetchingNextPage, fetchNextPage}) {
    if (isPending) return <TrainerSearchResultsSkeleton/>;

    // 실패 문구는 axiosInstance 가 알림으로 띄운다. 선택한 헬스장이 없다는 거절은 CenterGuard 가 내 정보를 다시 받은 뒤 띄우거나 센터 선택으로 보낸다
    if (isError) return null;

    if (getTotal(data) === 0) {
        // 이전 이름의 빈 결과로 새 이름에 맞는 트레이너가 없다고 보이지 않게 받기 전 자리를 그린다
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
                                    {/* 이름은 길어지면 한 줄로 말줄임한다 */}
                                    <span className={`truncate font-bold ${bodySmallClassName} text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`}>
                                        <KeywordHighlight text={trainer.name} keyword={keyword}/>
                                    </span>
                                    {/* 경력을 적지 않은 트레이너는 경력 줄을 비운다. Figma 첫 행만 경력이 이름 줄에 1.66px 겹쳐 있어 나머지 행 간격(3px)으로 통일한다 */}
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

// 결과를 받기 전 자리. 이름 첫 글자 원, 이름, 경력을 같은 크기의 상자로 그린다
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
