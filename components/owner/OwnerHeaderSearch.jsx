'use client';

import {useCallback, useRef, useState} from "react";
import Link from "next/link";
import {keepPreviousData, useQuery} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import {KeywordHighlight, SEARCH_DELAY} from "@/components/app/SearchSheet";
import CountSkeleton from "@/components/owner/CountSkeleton";
import useDebouncedValue from "@/hooks/useDebouncedValue";
import useDismissOnOutside from "@/hooks/useDismissOnOutside";
import ownerCenterTrainersApi from "@/lib/api/owner/ownerCenterTrainersApi";
import ownerCenterUsersApi from "@/lib/api/owner/ownerCenterUsersApi";
import {NAME_SEARCH_WORD_MAX_LENGTH} from "@/lib/util/constants";
import {addHyphen} from "@/lib/util/utils";
import {rowMenuDividerClassName} from "@/components/owner/OwnerRowMenu";
import {bodySmallClassName, captionClassName, primaryTextClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";

/*
 * 대표 웹 머리줄의 회원/트레이너 검색칸과 검색칸 아래에 펼치는 검색 결과 목록
 * Figma 에는 검색칸(PROT / Search Kind=Search 7)만 있고 검색 결과 화면이 없어 기본안으로 만들었다 (사용자 지시 12-11, 정해야할것 대표-9)
 * 이름을 입력하고 0.3초 멈추면(SEARCH_DELAY) 회원과 트레이너를 이름으로 찾아 회원, 트레이너 묶음으로 5명씩 보여준다
 *   회원 관리, 트레이너 관리 표와 같은 API 와 이름 검색이다. 회원 GET /api/owner/center-users, 트레이너 GET /api/owner/center-trainers (word, per_page 5. 서버 word max 50)
 *   묶음 이름 옆 숫자는 찾은 전체 인원이고, 전체 → 는 그 검색어로 회원 관리(/owner/users?word=), 트레이너 관리(/owner/trainers?word=) 표를 연다
 *   행은 이름(입력한 글자 강조)과 하이픈을 붙인 휴대폰이다. 대표 웹에 회원, 트레이너 상세 화면이 없어 누르면 그 이름으로 회원 관리, 트레이너 관리 표를 연다
 *   행이나 전체 → 를 누르면 목록을 닫고 검색칸을 비운다 (옮겨 간 표의 검색칸에 검색어가 들어가있다)
 *   링크는 검색어마다 주소가 달라 화면에 보일 때 미리 받지 않는다 (prefetch false. 운영 빌드에서 입력할 때마다 행 수만큼 미리 받게 된다)
 *   받기 전에는 묶음마다 숫자와 행 두 줄 자리에 스켈레톤을 두고, 찾은 사람이 없으면 '검색된 회원이 없어요' 한 줄이다. 받지 못하면 실패 문구는 axiosInstance 가 알림으로 띄우고 그 묶음을 비운다
 * 목록은 검색칸 아래 4px 에 검색칸 왼쪽 끝을 맞춰 검색칸과 설정 버튼 묶음 폭(340px)으로 펼친다. 상자는 고르는 칸 목록(OwnerSelect)과 같은 PROT / Menu 에 그림자다
 * 열고 닫기: 입력하거나 검색칸을 누르거나 Enter, 아래 화살표를 누르면 연다 (입력한 글자가 있을 때). 바깥을 누르거나 Esc 를 누르거나 초점이 검색칸과 목록 밖으로 나가면 닫는다
 *   Esc 로 닫으면 초점을 검색칸에 둔다 (useDismissOnOutside). 그래서 초점을 받을 때가 아니라 누를 때 연다
 * 키보드: 검색칸에서 아래 화살표로 첫 결과 행, 목록 안에서 위아래 화살표로 결과 행을 옮기고, 첫 행에서 위 화살표를 누르면 검색칸으로 돌아간다
 *   화살표는 결과 행(data-search-result)만 옮겨 다닌다. 묶음 이름 줄의 전체 → 는 Tab 으로 간다
 */

// 묶음마다 보여줄 인원. 더 있으면 전체 → 로 표에서 조회한다
const resultLimit = 5;

// 받기 전 묶음마다 둘 행 수
const skeletonRowCount = 2;

// 회원, 트레이너 묶음. 쿼리 키는 회원 관리, 트레이너 관리 표와 앞부분(['owner', 'center-users'] 등)이 같아 회원, 트레이너를 바꾸면 같이 무효화된다
const searchGroups = [
    {
        key: 'users',
        label: '회원',
        emptyText: '검색된 회원이 없어요',
        listPath: '/owner/users',
        queryKeyPrefix: ['owner', 'center-users'],
        fetchList: params => ownerCenterUsersApi.index(params),
        toResult: centerUser => ({id: centerUser.id, name: centerUser.name, contact: centerUser.contact}),
    },
    {
        key: 'trainers',
        label: '트레이너',
        emptyText: '검색된 트레이너가 없어요',
        listPath: '/owner/trainers',
        queryKeyPrefix: ['owner', 'center-trainers'],
        fetchList: params => ownerCenterTrainersApi.index(params),
        toResult: centerTrainer => ({id: centerTrainer.id, name: centerTrainer.trainer.name, contact: centerTrainer.trainer.contact}),
    },
];

// 회원 관리, 트레이너 관리 표를 그 이름 검색으로 여는 주소
const getListHref = (listPath, word) => `${listPath}?${new URLSearchParams({word})}`;

// 목록 상자 (OwnerSelect 목록과 같다). 화면이 낮으면 목록 안에서 스크롤한다
const resultsClassName = 'absolute top-[calc(100%+4px)] left-0 z-20 flex max-h-[calc(100dvh-72px)] w-[340px] flex-col overflow-y-auto overscroll-contain rounded-[8px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] p-[4px] shadow-[0px_8px_24px_rgba(23,23,23,0.1)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-none';

// 두 번째 묶음 위 구분선 (행 ⋯ 메뉴 구분선)
const groupDividerClassName = `mt-[4px] pt-[4px] ${rowMenuDividerClassName}`;

// 결과 행 한 줄. 마우스를 올리거나 키보드로 옮긴 행은 OwnerSelect 의 가리킨 항목과 같은 회색 바탕이다
const rowClassName = 'flex h-[36px] items-center gap-[8px] rounded-[6px] px-[10px]';

const rowLinkClassName = `${rowClassName} outline-none hover:bg-[var(--prot-color-text-primary-alpha-7)] focus-visible:bg-[var(--prot-color-text-primary-alpha-7)] dark:hover:bg-[var(--prot-dark-surface-selected)] dark:focus-visible:bg-[var(--prot-dark-surface-selected)]`;

export default function OwnerHeaderSearch() {
    const [keyword, setKeyword] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const formRef = useRef(null);
    const inputRef = useRef(null);
    const resultsRef = useRef(null);
    const trimmedKeyword = keyword.trim();
    const searchedKeyword = useDebouncedValue(trimmedKeyword, SEARCH_DELAY);
    // 입력한 글자가 있을 때만 목록을 펼친다
    const isResultsOpen = isOpen && trimmedKeyword !== '';

    const close = useCallback(() => setIsOpen(false), []);
    useDismissOnOutside(isResultsOpen, close, formRef, inputRef);

    const changeKeyword = event => {
        setKeyword(event.target.value);
        setIsOpen(true);
    };

    // 결과는 입력하는 동안 받아서, Enter 는 닫혀있던 목록을 다시 열기만 한다
    const submit = event => {
        event.preventDefault();
        setIsOpen(true);
    };

    // 행이나 전체 → 로 표를 열면 목록을 닫고 검색칸을 비운다
    const finish = () => {
        setIsOpen(false);
        setKeyword('');
    };

    const getResultLinks = () => Array.from(resultsRef.current.querySelectorAll('[data-search-result]'));

    // 아래 화살표: 목록이 닫혀있으면 열고, 열려있으면 첫 결과 행으로 옮긴다. 한글을 조합하는 중의 키는 넘긴다
    const handleInputKeyDown = event => {
        if (event.key !== 'ArrowDown' || event.nativeEvent.isComposing || trimmedKeyword === '') return;
        event.preventDefault();

        if (!isResultsOpen) {
            setIsOpen(true);
            return;
        }

        const resultLinks = getResultLinks();
        if (resultLinks.length > 0) resultLinks[0].focus();
    };

    const handleResultsKeyDown = event => {
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
        const resultLinks = getResultLinks();
        const focusedIndex = resultLinks.indexOf(document.activeElement);
        if (focusedIndex === -1) return;
        event.preventDefault();

        if (event.key === 'ArrowDown') {
            resultLinks[Math.min(focusedIndex + 1, resultLinks.length - 1)].focus();
        } else if (focusedIndex === 0) {
            inputRef.current.focus();
        } else {
            resultLinks[focusedIndex - 1].focus();
        }
    };

    // 초점이 검색칸과 목록 밖으로 나가면(Tab, 다른 창) 닫는다. 목록을 누를 때는 초점이 옮겨가지 않는다 (목록의 onMouseDown)
    const closeOnFocusOut = event => {
        if (!formRef.current.contains(event.relatedTarget)) close();
    };

    return (
        <form ref={formRef} role="search" onSubmit={submit} onBlur={closeOnFocusOut} className="relative min-w-0 flex-1">
            {/* 검색칸 모양은 Figma 그대로다 */}
            <label className="flex h-[40px] items-center rounded-[100px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-canvas)] pr-[11.67px] pl-[11.66px] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)]">
                <ThemeImg className="size-[18px] flex-none" src="/images/owner-nav/icon_search.svg" darkSrc="/images/owner-nav/icon_search_dark.svg" width={18} height={18} alt=""/>
                <input
                    ref={inputRef}
                    type="text"
                    name="word"
                    autoComplete="off"
                    enterKeyHint="search"
                    aria-label="회원/트레이너 검색"
                    placeholder="회원/트레이너 검색"
                    maxLength={NAME_SEARCH_WORD_MAX_LENGTH}
                    value={keyword}
                    onChange={changeKeyword}
                    onClick={() => setIsOpen(true)}
                    onKeyDown={handleInputKeyDown}
                    className="ml-[8px] h-[17.33px] min-w-0 flex-1 bg-transparent px-[2px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] font-normal text-[color:var(--prot-color-text-primary)] outline-none placeholder:text-[color:var(--prot-color-text-muted-contrast)] dark:text-[color:var(--prot-dark-text-primary)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)]"
                />
            </label>

            {isResultsOpen && (
                // 목록을 눌러도 초점이 검색칸에 남게 누르기 전에 막는다 (OwnerSelect 와 같다)
                <div ref={resultsRef} role="region" aria-label="회원/트레이너 검색 결과" onMouseDown={event => event.preventDefault()} onKeyDown={handleResultsKeyDown} className={resultsClassName}>
                    {searchGroups.map((group, index) => (
                        <OwnerHeaderSearchGroup
                            key={group.key}
                            group={group}
                            keyword={trimmedKeyword}
                            searchedKeyword={searchedKeyword}
                            onFinish={finish}
                            className={index > 0 ? groupDividerClassName : ''}
                        />
                    ))}
                </div>
            )}
        </form>
    );
}

// 회원, 트레이너 묶음 하나. 이름 줄(묶음 이름, 찾은 인원, 전체 →)과 결과 행이다
// keyword: 이름에서 강조할 입력한 글자, searchedKeyword: 결과를 부른 검색어 (입력을 0.3초 멈춘 값), onFinish: 행이나 전체 → 를 누를 때
function OwnerHeaderSearchGroup({group, keyword, searchedKeyword, onFinish, className}) {
    const params = {word: searchedKeyword, per_page: resultLimit};
    // 새 검색어의 결과를 받는 동안에는 이전 검색어의 결과를 그대로 둔다 (입력할 때마다 스켈레톤으로 바뀌지 않게)
    const {data, isPending, isError, isPlaceholderData} = useQuery({
        queryKey: [...group.queryKeyPrefix, 'list', params],
        queryFn: () => group.fetchList(params).then(response => response.data),
        enabled: searchedKeyword !== '',
        placeholderData: keepPreviousData,
    });

    // 처음 입력한 글자를 아직 부르지 않았거나(searchedKeyword 빈 칸) 처음 받는 중이면 받기 전 자리를 그린다
    // 이전 검색어의 빈 결과로 새 검색어에 맞는 사람이 없다고 보이지 않게, 그 결과를 두고 받는 동안에도 받기 전 자리를 그린다
    const isLoading = searchedKeyword === '' || isPending || (isPlaceholderData && data.meta.total === 0);
    const total = isLoading || isError ? null : data.meta.total;

    return (
        <section aria-label={group.label} aria-busy={isLoading} className={className}>
            <div className="flex h-[32px] items-center gap-[8px] px-[10px]">
                <p className={`flex min-w-0 flex-1 items-center gap-[4px] font-bold ${captionClassName} ${tertiaryTextClassName}`}>
                    {group.label}
                    {isLoading ? <CountSkeleton/> : total !== null && <span>{total}</span>}
                </p>
                {total > 0 && (
                    <Link
                        href={getListHref(group.listPath, searchedKeyword)}
                        prefetch={false}
                        onClick={onFinish}
                        className={`flex-none rounded-[4px] font-bold whitespace-nowrap outline-none focus-visible:underline ${captionClassName} text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]`}
                    >
                        전체 →
                    </Link>
                )}
            </div>

            {isLoading && (
                <ul>
                    {Array.from({length: skeletonRowCount}, (_, index) => (
                        <li key={index} className={rowClassName}>
                            <Skeleton as="span" className="block h-[14px] w-[56px] rounded-[4px]"/>
                            <Skeleton as="span" className="ml-auto block h-[12px] w-[84px] rounded-[4px]"/>
                        </li>
                    ))}
                </ul>
            )}

            {total === 0 && <EmptyNotice className="px-[10px] py-[8px]">{group.emptyText}</EmptyNotice>}

            {total > 0 && (
                <ul>
                    {data.data.map(item => {
                        const result = group.toResult(item);

                        return (
                            <li key={result.id}>
                                <Link href={getListHref(group.listPath, result.name)} prefetch={false} onClick={onFinish} data-search-result="" className={rowLinkClassName}>
                                    {/* 이름은 API 값이라 길면 한 줄로 말줄임한다 */}
                                    <span title={result.name} className={`min-w-0 flex-1 truncate font-medium ${bodySmallClassName} ${primaryTextClassName}`}>
                                        <KeywordHighlight text={result.name} keyword={keyword}/>
                                    </span>
                                    <span className={`flex-none font-normal ${captionClassName} ${tertiaryTextClassName}`}>{addHyphen(result.contact)}</span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
}
