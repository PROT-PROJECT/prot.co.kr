'use client';

import Link from "next/link";
import {useInfiniteQuery} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import {EmptyNoticeWithLink} from "@/components/app/EmptyNoticeLink";
import NoCenterNotice from "@/components/trainer/NoCenterNotice";
import UserStatusBadge from "@/components/trainer/UserStatusBadge";
import Skeleton from "@/components/app/Skeleton";
import useQueryForm from "@/hooks/useQueryForm";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";
import trainerUsersApi from "@/lib/api/trainer/trainerUsersApi";
import {bodySmallClassName, cardClassName, primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";
import {FormatUserStatus, TrainerUserStatusValues, UserStatus} from "@/enums/statuses";
import {NAME_SEARCH_WORD_MAX_LENGTH} from "@/lib/util/constants";
import {formatElapsedTime, formatRelativeDayTime, getNextPageParam, getTotal} from "@/lib/util/utils";
import useDragScroll from "@/hooks/useDragScroll";

// 트레이너 회원 목록의 이름 검색, 상태 칩, 총 인원과 정렬, 회원 행. Figma 회원_트레이너(1:11689), 다크(31:27363)
// 회원은 User 로 부른다 (정해야할것 00-1). 행 한 건은 트레이너와 회원의 연결(TrainerUser)이다
// 목록: GET /api/trainer/users (status, word) 무한 목록 (설계 11 화면별 API 53). 고른 상태 칩과 검색어는 주소(?status=, ?word=)의 form 을 그대로 넘긴다
//   칩 인원은 응답의 status_counts, 전체 칩은 total_count 다. 총 N명은 고른 칩과 검색어로 걸러진 목록 수(meta.total)다 (정해야할것 트레이너연동-13)
//   칩과 뱃지의 상태 이름은 FormatUserStatus 다 (Figma '만료임박' 은 '만료 임박')
//   검색은 Figma 에 검색 화면이 없어서 입력칸으로 두고 입력을 마치면(검색 키) 주소에 남긴다
// 행: 이름, 상태 뱃지(status), 아래 줄은 다가오는 수업순이면 다음 수업(next_lesson_at, '오늘 19:00'), 없으면 '예정된 수업 없음', 만료 회원은 '만료 / 재등록 권유' 다
//   최근 활동순, 이름순이면 최근 활동(last_activity_at, '최근 활동 5분 전')이다 (Figma 2021:9092, 2021:9449)
// 정렬: Figma '다가오는 수업순 / 최근 활동순 / 이름순'. 다가오는 수업순이 기본이다. 서버는 sort 가 schedule, name 이 아니면 최근 활동순이다
// 회원 행은 Figma 연결이 없지만, 같은 행 모양과 회원 상세 제목을 가진 회원정보_트레이너(1:11899, /trainer/users/{CenterUser id})로 간다
// 지금 센터가 없으면 서버가 거절해서 부르지 않는다 (useTrainerCenterStatus)

// 상태 칩 순서 (전체는 주소에 값을 두지 않는다). 휴면은 트레이너 회원 상태가 아니다
const statusKeys = ['', ...TrainerUserStatusValues];

// 칩 문구 '이용중 13'. 처음 받는 동안은 인원(12px 글자, 16px 줄) 자리를 막대로 그리고, 인원이 없으면(센터 없음, 실패) 상태 이름만 쓴다
// countPage: 칩 인원을 실은 첫 페이지 응답 (없으면 null)
function ChipLabel({statusKey, countPage, isLoading}) {
    const label = statusKey === '' ? '전체' : FormatUserStatus[statusKey];
    if (isLoading) {
        return (
            <>
                {label}
                <Skeleton className="my-[2px] ml-[4px] h-[12px] w-[12px] rounded-[4px]"/>
            </>
        );
    }
    if (countPage === null) return label;

    return `${label} ${statusKey === '' ? countPage.total_count : countPage.status_counts[statusKey]}`;
}

// 행 아래 줄을 잇는 글자. Figma 가운뎃점은 상태와 권유가 목록처럼 읽히지 않게 / 로 쓴다 (사용자 지시 12-07)
const trainerUserDetailSeparator = ' / ';

// next_lesson_at 을 아직 주지 않는 서버(화면이 먼저 배포된 경우)에서는 빈 줄로 둔다
const getScheduleDetail = ({status, next_lesson_at: nextLessonAt}) => {
    if (nextLessonAt) return formatRelativeDayTime(nextLessonAt);
    if (status === UserStatus.EXPIRED) return `만료${trainerUserDetailSeparator}재등록 권유`;

    return nextLessonAt === null ? '예정된 수업 없음' : '';
};

const sortOptions = [{value: '', sort: 'schedule', label: '다가오는 수업순'}, {value: 'recent', sort: 'recent', label: '최근 활동순'}, {value: 'name', sort: 'name', label: '이름순'}];

// 서버의 최근 활동은 오늘 밤까지의 수업 시각이라 아직 안 온 시각일 수 있다
const getActivityDetail = ({last_activity_at: lastActivityAt}) => {
    if (lastActivityAt === null) return '최근 활동 없음';
    if (!lastActivityAt) return '';

    const elapsed = Date.parse(`${lastActivityAt.replace(' ', 'T')}+09:00`) > Date.now() ? '오늘' : formatElapsedTime(lastActivityAt).replace('방금 전', '방금');
    const hours = /^(\d+)시간 전$/.exec(elapsed)?.[1] ?? 0;

    return `최근 활동\u00a0 ${hours >= 24 ? `${Math.floor(hours / 24)}일 전` : elapsed}`;
};

// PROT / Badge (Size=Small). 칩 글자는 인원수가 API 값이라 폭을 고정하지 않는다
// Figma 수정본 칩은 높이 33px, 글자가 Label small SemiBold(12px)이고 바깥 테두리에서 8px 안쪽에 있다 (테두리 1px + 7px)
const chipClassName = 'flex h-[33px] flex-none cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-100,100px)] border px-[7px] font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)]';

// Kind=Primary. Figma 수정본은 밝은 시안, 다크 시안 모두 바탕이 brand primary 다
const selectedChipClassName = 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';

// Kind=Secondary
const otherChipClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

const userListClassName = 'mt-[8px] flex flex-col gap-[8px] px-[20px]';

const userCardClassName = `flex items-center gap-[12px] p-[13.667px] ${cardClassName}`;

// 로딩 중 회원 행. 이름(14px 글자, 20px 줄)과 뱃지(24px), 아래 줄(14px 글자, 20px 줄) 자리를 막대로 그린다
function UserRowSkeleton() {
    return (
        <li className={userCardClassName}>
            <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
                <span className="flex items-center gap-[6px]">
                    <Skeleton className="my-[3px] h-[14px] w-[48px] rounded-[4px]"/>
                    <Skeleton className="h-[24px] w-[46px] rounded-[var(--prot-shared-cornerradius-6,6px)]"/>
                </span>
                <Skeleton className="my-[3px] h-[14px] w-[72px] rounded-[4px]"/>
            </span>
            <ThemeImg className="flex-none" src="/images/app-common/icon_chevron_right.svg" darkSrc="/images/app-common/icon_chevron_right_dark.svg" width={18} height={18} alt=""/>
        </li>
    );
}

export default function UserBoard() {
    const dragScrollRef = useDragScroll();

    // 검색하면 결과 목록이 키보드에 가리지 않게 키보드를 내린다
    const {form, setForm, searchTerm, onWordChange, search} = useQueryForm({status: '', word: '', sort: ''}, {closeKeyboardOnSearch: true});
    // 주소에 없는 상태 값이 들어오면 전체로 보고 빈 값으로 보낸다 (그대로 보내면 서버가 422 로 거절한다)
    const selectedStatus = statusKeys.includes(form.status) ? form.status : '';
    const selectedSort = sortOptions.find(option => option.value === form.sort) ?? sortOptions[0];
    const params = {...form, status: selectedStatus, sort: selectedSort.sort};
    const {isChecked, hasCenter, canLoadCenterData} = useTrainerCenterStatus();
    const {data, isError, isPlaceholderData, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: ['trainer', 'users', params],
        queryFn: ({pageParam}) => trainerUsersApi.index({...params, page: pageParam}).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
        enabled: canLoadCenterData,
    });
    // 처음 받는 동안 (칩 인원과 목록 자리를 그린다)
    const isFirstLoading = !isChecked || (hasCenter && data === undefined && !isError);
    // 칩이나 검색어를 바꾸면 새 목록이 올 때까지 이전 목록(keepPreviousData) 대신 자리를 그린다. 칩 인원은 이전 값을 그대로 둔다
    const isListLoading = isFirstLoading || (hasCenter && isPlaceholderData);
    // 센터가 없으면 캐시에 남은 그 전 센터의 인원을 그리지 않는다
    const countPage = hasCenter && data !== undefined ? data.pages[0] : null;
    const clearSearch = () => {
        onWordChange({target: {value: ''}});
        setForm({word: ''});
    };

    return (
        <>
            {/* PROT / Search (Kind=Search 2). 테두리가 있어서 출력의 왼쪽 여백 대체값(18.667px)이 아니라 변수 이름의 값(17.667px)을 쓴다. 다크 시안은 테두리가 진하고 그림자가 없다 */}
            <form role="search" onSubmit={search} className="mx-[20px] mt-[8px]">
                <label className="flex h-[48px] w-full items-center gap-[var(--prot-shared-itemspacing-10,10px)] rounded-[var(--prot-shared-cornerradius-100,100px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[17.667px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none">
                    <ThemeImg className="flex-none" src="/images/app-common/icon_search.svg" darkSrc="/images/app-common/icon_search_dark.svg" width={18} height={18} alt=""/>
                    <input
                        type="text"
                        enterKeyHint="search"
                        value={searchTerm}
                        onChange={onWordChange}
                        maxLength={NAME_SEARCH_WORD_MAX_LENGTH}
                        placeholder="이름 검색"
                        aria-label="이름 검색"
                        className={`min-w-0 flex-1 bg-transparent font-medium text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] outline-none placeholder:text-[color:var(--prot-light-text-tertiary)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)] ${primaryTextClassName}`}
                    />
                    {searchTerm !== '' && (
                        <button type="button" aria-label="검색어 지우기" onClick={clearSearch} className={`-mr-[8px] flex size-[32px] flex-none cursor-pointer items-center justify-center ${secondaryTextClassName}`}>
                            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                                <path d="M2 2l10 10M12 2 2 12"/>
                            </svg>
                        </button>
                    )}
                </label>
            </form>

            {/* Figma 칩 줄은 화면 폭 전체가 가로로 스크롤되고 칩은 양옆 20px 안쪽에서 시작한다 */}
            <div ref={dragScrollRef} aria-busy={isFirstLoading || undefined} className="mt-[8px] flex gap-[6px] overflow-x-auto px-[20px] pt-[6px] scrollbar-hidden">
                {statusKeys.map(statusKey => {
                    const isSelected = statusKey === selectedStatus;
                    return (
                        <button key={statusKey} type="button" aria-pressed={isSelected} onClick={() => setForm({status: statusKey})} className={`${chipClassName} ${isSelected ? selectedChipClassName : otherChipClassName}`}>
                            <ChipLabel statusKey={statusKey} countPage={countPage} isLoading={isFirstLoading}/>
                        </button>
                    );
                })}
            </div>

            {/* 양 끝 정렬 줄이라 글자가 길어져도 붙지 않게 최소 간격만 둔다 */}
            <div className={`mx-[20px] mt-[8px] flex items-start justify-between gap-[12px] px-[4px] pt-[6px] font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>
                {/* 총 인원(14px 글자, 20px 줄)은 목록을 받기 전에는 막대로 그린다 */}
                {isListLoading ? <Skeleton className="my-[3px] h-[14px] w-[40px] rounded-[4px]"/> : <span className="whitespace-nowrap">{countPage === null ? '' : `총 ${getTotal(data)}명`}</span>}
                <span className="flex gap-[14px] whitespace-nowrap">
                    {sortOptions.map(option => {
                        const isSelected = option === selectedSort;
                        return (
                            <button key={option.sort} type="button" aria-pressed={isSelected} onClick={() => setForm({sort: option.value})} className={`relative cursor-pointer touch-target ${isSelected ? 'font-bold text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-brand-primary)]' : ''}`}>
                                {option.label}
                            </button>
                        );
                    })}
                </span>
            </div>

            {isListLoading && (
                <ul aria-busy="true" className={userListClassName}>
                    {[1, 2, 3, 4].map(key => <UserRowSkeleton key={key}/>)}
                </ul>
            )}

            {isChecked && !hasCenter && <NoCenterNotice className="mt-[8px] px-[24px]"/>}

            {/* 불러오기 실패 문구는 axiosInstance 가 알림이나 오류 화면으로 띄운다 */}
            {!isListLoading && hasCenter && data !== undefined && getTotal(data) === 0 && (form.word === '' ? (selectedStatus === ''
                ? <EmptyNoticeWithLink notice={<>등록된 회원이 없어요<br/>회원에게 초대 코드를 공유해 주세요.</>} href="/trainer/users/add" linkLabel="회원 추가하기" isCentered className="px-[24px] pt-[165px]"/>
                : <EmptyNotice className="mt-[8px] px-[24px]">회원이 없어요</EmptyNotice>) : (
                <div className="flex flex-col items-center gap-[12px] px-[24px] pt-[100px]">
                    <EmptyNotice className="text-center">검색 결과가 없어요<br/>다른 이름으로 검색해 주세요.</EmptyNotice>
                    <button type="button" onClick={clearSearch} className={`relative cursor-pointer font-bold touch-target text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-brand-primary)] ${bodySmallClassName}`}>검색어 지우기 ›</button>
                </div>
            ))}

            {!isListLoading && hasCenter && data !== undefined && getTotal(data) > 0 && (
            <>
            <ul className={userListClassName}>
                <InfiniteList data={data} renderer={trainerUser => {
                    return (
                        <li key={trainerUser.id}>
                            {/* PROT / Card (Kind=Content 70). 테두리가 있어서 출력의 여백 대체값(14.667px)이 아니라 변수 이름의 값(13.667px)을 쓴다 */}
                            {/* 이름과 마지막 활동은 API 값이라 한 줄로 두고 길면 말줄임한다 */}
                            <Link href={`/trainer/users/${trainerUser.center_user_id}`} className={`cursor-pointer ${userCardClassName}`}>
                                <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
                                    <span className="flex items-center gap-[6px]">
                                        <span className={`min-w-0 truncate font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{trainerUser.center_user.name}</span>
                                        <UserStatusBadge status={trainerUser.status}/>
                                    </span>
                                    {/* 아래 줄이 비어도 행 높이가 같게 빈 칸 글자를 둔다 */}
                                    <span className={`truncate font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{(selectedSort.sort === 'schedule' ? getScheduleDetail(trainerUser) : getActivityDetail(trainerUser)) || '\u00a0'}</span>
                                </span>
                                <ThemeImg className="flex-none" src="/images/app-common/icon_chevron_right.svg" darkSrc="/images/app-common/icon_chevron_right_dark.svg" width={18} height={18} alt=""/>
                            </Link>
                        </li>
                    );
                }}/>
            </ul>
            <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
            </>
            )}
        </>
    );
}
