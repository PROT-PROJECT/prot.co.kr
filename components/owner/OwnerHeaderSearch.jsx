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

const resultLimit = 5;

const skeletonRowCount = 2;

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

const getListHref = (listPath, word) => `${listPath}?${new URLSearchParams({word})}`;

const resultsClassName = 'absolute top-[calc(100%+4px)] left-0 z-20 flex max-h-[calc(100dvh-72px)] w-[340px] flex-col overflow-y-auto overscroll-contain rounded-[8px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] p-[4px] shadow-[0px_8px_24px_rgba(23,23,23,0.1)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-none';

const groupDividerClassName = `mt-[4px] pt-[4px] ${rowMenuDividerClassName}`;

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
    const isResultsOpen = isOpen && trimmedKeyword !== '';

    const close = useCallback(() => setIsOpen(false), []);
    useDismissOnOutside(isResultsOpen, close, formRef, inputRef);

    const changeKeyword = event => {
        setKeyword(event.target.value);
        setIsOpen(true);
    };

    const submit = event => {
        event.preventDefault();
        setIsOpen(true);
    };

    const finish = () => {
        setIsOpen(false);
        setKeyword('');
    };

    const getResultLinks = () => Array.from(resultsRef.current.querySelectorAll('[data-search-result]'));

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

    const closeOnFocusOut = event => {
        if (!formRef.current.contains(event.relatedTarget)) close();
    };

    return (
        <form ref={formRef} role="search" onSubmit={submit} onBlur={closeOnFocusOut} className="relative min-w-0 flex-1">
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

function OwnerHeaderSearchGroup({group, keyword, searchedKeyword, onFinish, className}) {
    const params = {word: searchedKeyword, per_page: resultLimit};
    const {data, isPending, isError, isPlaceholderData} = useQuery({
        queryKey: [...group.queryKeyPrefix, 'list', params],
        queryFn: () => group.fetchList(params).then(response => response.data),
        enabled: searchedKeyword !== '',
        placeholderData: keepPreviousData,
    });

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
