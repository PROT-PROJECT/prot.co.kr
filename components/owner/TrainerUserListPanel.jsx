'use client';

import {useEffect, useId, useRef, useState} from "react";
import {useInfiniteQuery} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import OwnerSortLabel, {getSortParam} from "@/components/owner/OwnerSortLabel";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import CountSkeleton from "@/components/owner/CountSkeleton";
import SidePanel from "@/components/owner/SidePanel";
import useQueryForm from "@/hooks/useQueryForm";
import ownerCenterTrainersApi from "@/lib/api/owner/ownerCenterTrainersApi";
import {FormatUserStatus, TrainerUserStatusValues, UserStatus} from "@/enums/statuses";
import {bodySmallClassName, labelSmallClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import {NAME_SEARCH_WORD_MAX_LENGTH} from "@/lib/util/constants";
import {getNextPageParam, getTotal, getTrainerUserDetail} from "@/lib/util/utils";
import useDragScroll from "@/hooks/useDragScroll";

// 선택한 트레이너의 회원 리스트(1:13371, 다크 31:36337) 443.59x959.98. 화면 오른쪽 끝에 붙는 높이 960 패널이라 SidePanel 로 띄운다
// 트레이너 행 더보기 메뉴의 수업일지 확인으로 연다. Figma 에 여는 연결이 없고, 이 패널에서 회원을 고르면 회원별 정보 및 일지 확인(1:13556)의
// PT 내역(수업일지)으로 이어져서 수업일지 확인에 걸었다 (페이지 아래 메모 "수정-대표앱에서 수업일지확인")
// 전환과 딤은 대표 웹의 다른 오른쪽 패널(회원 관리03_메시지 1:15136)과 같다 (MOVE_IN LEFT 0.3초 EASE_OUT, 딤 rgba(0,0,0,0.45))
// 닫는 요소가 Figma 에 없다. 패널 밖(딤)을 누르거나 Esc 를 누르면 닫는다 (딤은 SidePanel closeOnDimClick, Esc 는 TrainerBoard)
// 목록: GET /api/owner/center-trainers/{centerTrainer}/users (status, word) 무한 목록 (11 화면별 API 113). 트레이너앱 회원 목록과 같은 조회, 정렬(최근활동순)이다
//   상태 칩과 검색어는 띄운 화면이라 주소에 두지 않고(useQueryForm syncUrl false) 화면 안 값으로 둔다 (설계 11 프론트 연동 2). 다시 열면 처음 값으로 되돌린다
//   칩 인원은 응답의 status_counts, 전체 칩은 total_count 다. 총 N명은 고른 칩과 검색어로 걸러진 회원 수(meta.total)다 (트레이너앱 회원 목록과 같은 기준)
//   칩과 뱃지의 상태 이름은 FormatUserStatus 다 (Figma '만료임박' 은 '만료 임박')
//   받는 동안과 칩, 검색어, 트레이너를 바꿔 새로 받는 동안 칩 숫자, 총 인원, 카드 자리에 스켈레톤을 두고, 받지 못하면 그 자리를 비운다
//   목록 아래 끝까지 내리면 다음 페이지를 받는다
// 칩 줄은 Figma 수정본에서 패널 안에 들어가지만(글자 12px), 칩 인원이 API 값이라 늘면 패널 폭을 넘을 수 있어 가로로 밀어 보는 줄로 둔다
// 이름 검색은 검색 화면이 Figma 에 없어 입력칸으로 두고 Enter 로 검색한다. 정렬은 Figma 16 담당 회원 정렬 메뉴이고 서버 sort 를 쓴다
// 카드: 이름, 상태 뱃지, 아래 줄은 마지막 활동('오늘 19:00', '어제 21:00', '5.21 14:00'), 만료 회원은 '만료 / 재등록 권유' (Figma 가운뎃점 대신 트레이너앱과 같은 /, 대표연동-13). 활동이 없으면 비운다
// 회원 카드를 누르면 회원별 정보 및 일지 확인 패널을 이 패널 위에 띄운다
// Figma 는 회원 카드 목록을 높이 574.8px 의 안쪽 스크롤로 그렸다. 띄운 화면이라 안쪽 스크롤로 두고, 창이 낮아도 바깥과 두 겹으로 스크롤되지 않게 목록이 남은 높이를 채운다 (960 높이에서 574.8px 가 되게 아래 여백을 둔다)
// 박지영 카드만 두 줄 간격이 3.424px 로 다른 카드(3.412px)와 달라 많은 쪽 값으로 맞춘다

// 상태 칩 순서. 전체는 값이 없다. 휴면은 트레이너 기준 회원 상태가 아니다
const statusKeys = ['', ...TrainerUserStatusValues];

// 회원 카드 상태 뱃지 색. 다크 시안은 이용중만 success 색이고 만료임박, 신규는 바탕 없이(카드와 같은 색) 흰 글자다
const statusBadgeClassNames = {
    [UserStatus.ACTIVE]: 'bg-[var(--prot-color-status-success-alpha-10)] text-[color:var(--prot-color-text-accent-contrast)] dark:bg-[var(--prot-dark-feedback-successSurface)] dark:text-[color:var(--prot-dark-feedback-success)]',
    [UserStatus.EXPIRING]: 'bg-[var(--prot-color-status-warning-alpha-10)] text-[color:var(--prot-color-status-warning)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]',
    [UserStatus.NEW]: 'bg-[var(--prot-color-brand-primary-alpha-10)] text-[color:var(--prot-color-text-accent-contrast)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]',
    [UserStatus.EXPIRED]: 'bg-[var(--prot-color-text-secondary-alpha-10)] text-[color:var(--prot-light-text-secondary)] dark:bg-[var(--prot-dark-surface-selected)] dark:text-[color:var(--prot-dark-text-secondary)]',
};

// 받기 전 카드 자리 수
const skeletonCardCount = 5;

// 흰 카드 공통 모양 (PROT / Card). 다크 시안은 그림자 대신 PROT/Dark/Glass/Surface 다. 회원별 정보 패널도 같이 쓴다
export const panelCardClassName = 'rounded-[20.474px] border-[1.137px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_1.137px_1.137px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

// PROT / Controls (Kind=Primary Selected, Secondary). Figma 수정본은 글자가 Label small SemiBold(12px)이고 칩마다 높이와 여백이 조금씩 달라(전체 38px, 만료 39px)
// 다섯 칩 중 셋이 쓰는 높이 40.27px, 글자가 테두리 안쪽 8px 인 값으로 맞췄다 (12-10 대조)
const chipClassName = 'flex h-[40.27px] flex-none cursor-pointer items-center justify-center gap-[4px] rounded-[113.742px] border-[1.137px] px-[8px] font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)]';
const selectedChipClassName = 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';
const otherChipClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

const userCardClassName = `flex w-full items-center gap-[13.649px] p-[15.545px] text-left ${panelCardClassName}`;

const nameClassName = 'min-w-0 truncate font-semibold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

// 카드 오른쪽 화살표. 회원별 정보 패널의 PT 내역 카드도 같이 쓴다
export const chevronIcon = <ThemeImg className="size-[20.474px] flex-none" src="/images/owner-trainers/icon_chevron_right.svg" darkSrc="/images/owner-trainers/icon_chevron_right_dark.svg" width={20} height={20} alt=""/>;

// 카드 아래 줄('만료 / 재등록 권유')을 잇는 글자. 트레이너앱 회원 목록과 같다. Figma 는 가운뎃점이지만 쓰지 않는다 (대표연동-13, 사용자 지시 12-08)
const trainerUserDetailSeparator = ' / ';

// isOpen: 열림, onClose: 닫기 (패널 밖 딤을 누를 때)
// centerTrainer: 고른 트레이너 행 (CenterTrainer. 처음 열기 전이면 null), onSelectUser(trainerUser): 회원 카드를 누를 때
const sortOptions = [
    {value: '', label: '최근 활동순', text: '최근활동순'},
    {value: 'name', label: '이름순'},
    {value: 'expiring', label: '만료 임박순'},
];

export default function TrainerUserListPanel({isOpen, onClose, centerTrainer, onSelectUser}) {
    const dragScrollRef = useDragScroll();

    const titleId = useId();
    const {form, setForm, searchTerm, onWordChange, search, clearForm} = useQueryForm({status: '', word: '', sort: ''}, {syncUrl: false});
    const listRef = useRef(null);

    // 패널은 늘 그려져 있어서 다시 열 때 고른 상태, 검색어, 목록 스크롤을 처음 값으로 되돌린다
    useEffect(() => {
        if (isOpen) listRef.current.scrollTop = 0;
    }, [isOpen]);
    const [wasOpen, setWasOpen] = useState(isOpen);
    if (isOpen !== wasOpen) {
        setWasOpen(isOpen);
        if (isOpen) clearForm();
    }

    const params = {...form, sort: getSortParam(sortOptions, form.sort)};
    const centerTrainerId = centerTrainer === null ? null : centerTrainer.id;
    const {data, isLoading, isPlaceholderData, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: ['owner', 'center-trainers', centerTrainerId, 'users', params],
        queryFn: ({pageParam}) => ownerCenterTrainersApi.users(centerTrainerId, {...params, page: pageParam}).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
        enabled: isOpen && centerTrainerId !== null,
    });
    // 칩, 검색어, 트레이너를 바꾸면 새 목록이 올 때까지 이전 목록(keepPreviousData) 대신 자리를 그린다
    const isListLoading = isLoading || isPlaceholderData;
    const isLoaded = !isListLoading && data !== undefined;

    return (
        <SidePanel
            isOpen={isOpen}
            onClose={onClose}
            closeOnDimClick
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName="w-[443.59px] bg-[var(--prot-color-supporting-fcfcfc)] dark:bg-[var(--prot-dark-background-main)]"
        >
            <div className="flex h-full min-h-0 flex-col px-[22.748px] pt-[18.875px] pb-[146.337px]">
                <div className="flex items-center justify-between gap-[12px]">
                    <h2 id={titleId} className="font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">회원</h2>
                    <button type="button" aria-label="닫기" onClick={onClose} className="flex size-[32px] flex-none cursor-pointer items-center justify-center rounded-[10px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]">✕</button>
                </div>

                {/* 이름 검색 (PROT / Search Kind=Search 6). 아이콘은 테두리 안쪽 20.094px 에 있다 */}
                <form role="search" onSubmit={search} className="mt-[34.584px] flex h-[54.596px] items-center gap-[11.374px] rounded-[113.742px] border-[1.137px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[20.094px] drop-shadow-[0px_1.137px_1.137px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none">
                    <ThemeImg className="size-[20.474px] flex-none" src="/images/owner-trainers/icon_search_large.svg" darkSrc="/images/owner-trainers/icon_search_large_dark.svg" width={20} height={20} alt=""/>
                    <input
                        type="text"
                        enterKeyHint="search"
                        aria-label="회원 이름 검색"
                        placeholder="이름 검색"
                        maxLength={NAME_SEARCH_WORD_MAX_LENGTH}
                        value={searchTerm}
                        onChange={onWordChange}
                        className="h-[26px] min-w-0 flex-1 bg-transparent font-medium text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] outline-none placeholder:text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-primary)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)]"
                    />
                </form>

                {/* 상태 칩. 패널 양 끝까지 밀어 볼 수 있다. 인원을 받기 전에는 숫자 자리에 스켈레톤을 두고, 받지 못하면 상태 이름만 둔다 */}
                <div ref={dragScrollRef} role="group" aria-label="회원 상태" className="-mx-[22.748px] mt-[9.099px] flex h-[44.735px] gap-[6.825px] overflow-x-auto px-[22.747px] pt-[4.465px] scrollbar-hidden">
                    {statusKeys.map(statusKey => {
                        const label = statusKey === '' ? '전체' : FormatUserStatus[statusKey];
                        return (
                            <button
                                key={statusKey}
                                type="button"
                                aria-pressed={statusKey === form.status}
                                onClick={() => setForm({...form, status: statusKey})}
                                className={`${chipClassName} ${statusKey === form.status ? selectedChipClassName : otherChipClassName}`}
                            >
                                {isListLoading && <>{label}<CountSkeleton/></>}
                                {!isListLoading && (isLoaded ? `${label} ${statusKey === '' ? data.pages[0].total_count : data.pages[0].status_counts[statusKey]}` : label)}
                            </button>
                        );
                    })}
                </div>

                <div className={`mt-[9.099px] flex items-start justify-between gap-[12px] px-[4.55px] pt-[6.825px] font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>
                    <p className="flex h-[var(--prot-bodysmall-lineheight)] min-w-0 items-center truncate">
                        {isListLoading && <Skeleton as="span" className="inline-block h-[14px] w-[48px] rounded-[4px]"/>}
                        {isLoaded && `총 ${getTotal(data)}명`}
                    </p>
                    <OwnerSortLabel options={sortOptions} value={form.sort} onChange={sort => setForm({...form, sort})} triggerClassName="flex cursor-pointer items-center gap-[4px] whitespace-nowrap"/>
                </div>

                {/* 회원 카드 (PROT / Card Kind=Content 109). 이름은 API 값이라 한 줄로 두고 길면 말줄임한다 */}
                {/* 스크롤 칸을 패널 끝까지 넓혀 세로 스크롤바가 회원 카드 테두리에 붙지 않고 패널 오른쪽 끝에 오게 한다 (사용자 지시 12-01). 스크롤바가 자리를 차지하는 PC 에서는 그만큼 카드 폭이 준다 */}
                <ul ref={listRef} aria-busy={isListLoading} className="-mx-[22.748px] mt-[9.099px] flex min-h-0 flex-1 flex-col gap-[9.099px] overflow-y-auto overscroll-contain px-[22.748px]">
                    {isListLoading && Array.from({length: skeletonCardCount}, (_, index) => (
                        <li key={index} className="flex-none">
                            <div className={userCardClassName}>
                                <span className="flex min-w-0 flex-1 flex-col gap-[3.412px]">
                                    <span className="flex items-center gap-[6.825px]">
                                        <Skeleton className="my-[4px] h-[16px] w-[56px] rounded-[4px]"/>
                                        <Skeleton className="h-[26.825px] w-[52px] rounded-[6.825px]"/>
                                    </span>
                                    <Skeleton className="my-[3px] h-[14px] w-[80px] rounded-[4px]"/>
                                </span>
                                {chevronIcon}
                            </div>
                        </li>
                    ))}
                    {isLoaded && getTotal(data) === 0 && (
                        <li className="flex-none"><EmptyNotice className="px-[4.55px]">{form.status === '' && form.word === '' ? '담당 회원이 없어요' : '조건에 맞는 회원이 없어요'}</EmptyNotice></li>
                    )}
                    {isLoaded && (
                        <InfiniteList data={data} renderer={trainerUser => (
                            <li key={trainerUser.id} className="flex-none">
                                <button type="button" aria-haspopup="dialog" onClick={() => onSelectUser(trainerUser)} className={`cursor-pointer ${userCardClassName}`}>
                                    <span className="flex min-w-0 flex-1 flex-col gap-[3.412px]">
                                        <span className="flex items-center gap-[6.825px]">
                                            <span className={nameClassName}>{trainerUser.center_user.name}</span>
                                            <span className={`flex h-[27px] flex-none items-center rounded-[6.825px] px-[8px] font-semibold whitespace-nowrap ${labelSmallClassName} ${statusBadgeClassNames[trainerUser.status]}`}>{FormatUserStatus[trainerUser.status]}</span>
                                        </span>
                                        <span className={`min-h-[var(--prot-bodysmall-lineheight)] truncate font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{getTrainerUserDetail(trainerUser, trainerUserDetailSeparator)}</span>
                                    </span>
                                    {chevronIcon}
                                </button>
                            </li>
                        )}/>
                    )}
                    {/* 목록 아래 끝까지 내리면 다음 페이지를 받는다 */}
                    {isLoaded && <li className="flex-none"><InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/></li>}
                </ul>
            </div>
        </SidePanel>
    );
}
