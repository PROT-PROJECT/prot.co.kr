'use client';

import {useRef, useState} from "react";
import {useInfiniteQuery} from "@tanstack/react-query";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import CountSkeleton from "@/components/owner/CountSkeleton";
import PanelBackButton from "@/components/owner/PanelBackButton";
import InquiryDetail from "@/components/owner/InquiryDetail";
import {inquiryEmptyText} from "@/components/owner/DashboardInquiryCard";
import useQueryForm from "@/hooks/useQueryForm";
import useGoBack from "@/hooks/useGoBack";
import useOverlayLock from "@/hooks/useOverlayLock";
import useOwnerInquirySummaryQuery from "@/hooks/useOwnerInquirySummaryQuery";
import ownerInquiriesApi from "@/lib/api/owner/ownerInquiriesApi";
import {closeEasingClassName, openEasingClassName} from "@/components/app/overlayEasing";
import {bodySmallClassName} from "@/components/owner/ownerClassNames";
import {InquiryStatus} from "@/enums/statuses";
import {FormatInquiryType} from "@/enums/types";
import {OWNER_DASHBOARD_PATH} from "@/lib/util/constants";
import {formatReceivedTime, getInquiryAuthorName, getNextPageParam, getTotal} from "@/lib/util/utils";

// 헬스장 문의 내역01_모든 문의 보기 클릭시(1:1895, 다크 31:34569), 헬스장 문의 내역02_문의 내역에서 선택 or 응답 클릭시(1:2210, 다크 31:34884)
// Figma 는 대시보드를 딤(rgba(0,0,0,0.45), 다크 rgba(19,19,19,0.45))으로 덮고 오른쪽 끝에 문의 패널을 그린 전체 화면 프레임이라 대시보드 위에 띄운다
// 열림과 고른 문의는 주소(?panel=inquiries, &inquiry_id=)에 둔다. 대시보드의 모든 문의 보기, 확인 링크가 기록을 쌓으며 열고, 패널 안에서 문의를 고르면 기록을 바꾼다
// 그래서 패널의 뒤로(‹)와 기기 뒤로가기 모두 패널을 열기 전 대시보드로 돌아간다 (주소로 바로 열어 돌아갈 기록이 없으면 대시보드로 간다)
// components/owner/SidePanel 을 쓰지 않은 이유
//   1. Figma 연결이 MOVE_IN LEFT 가 아니라 화면 전체 DISSOLVE 0.3초 EASE_OUT 이다 (모든 문의 보기 → 1:1895)
//   2. 문의를 고르면 목록 칸(317.19px)이 왼쪽으로 밀리고 답변 칸(484.36px)이 붙는 두 칸 패널이다 (1:1895 → 1:2210 전환 없음)
// 닫을 때는 Figma 에 닫는 연결이 없어서 여는 전환을 거꾸로(0.3초 EASE_IN) 돌린다. 딤을 눌러도 닫히지 않는다 (Figma 딤에 연결 없음)
// 문의 행끼리 다르게 그린 것: 정태우 행만 Background+Border 레이어(테두리 없음)이고 내용 글자가 SemiBold 검정이다. 1:2210 에서 고른 문의라 고른 행 모습으로 쓰고, 고르지 않은 1:1895 에서는 다른 행과 같게 그린다
// 목록: GET /api/owner/inquiries (14 화면별 API 99). 최근 문의부터 10개씩 받고 목록 끝까지 내리면 다음 10개를 받는다. 패널을 열 때 받는다
//   행 이름은 문의한 회원 이름(익명 문의는 '익명'), 둘째 줄은 문의 유형과 들어온 때('청결/위생, 30분 전'), 셋째 줄은 문의 제목, 빨간 점은 미응답 문의다
//   미응답 칩은 화면 안에서 거르지 않고 status PENDING 으로 다시 부른다. 칩 숫자는 GET /api/owner/inquiries/summary 의 pending_count (대시보드 문의 카드와 같은 쿼리)
//   받기 전과 칩을 바꿔 새로 받는 동안에는 칩 숫자와 행 자리에 스켈레톤을 두고, 문의가 없으면 행 자리에 안내 한 줄을 둔다. 받지 못하면 그 자리를 비운다

// 주소 ?panel= 값. 대시보드 문의 카드(DashboardInquiryCard)의 링크 주소와 같다
const inquiryPanelKey = 'inquiries';

// 한 번에 받는 문의 수 (14 화면별 API 99 per_page 10). 받기 전 스켈레톤 행 수는 패널 높이에 맞춰 5개다
const inquiryPageSize = 10;
const skeletonInquiryCount = 5;

// 문의 목록 틀. 받은 목록은 안에서 스크롤하고, 받기 전 스켈레톤은 넘치는 행을 자른다
const listClassName = 'mt-[9.72px] flex min-h-0 flex-1 flex-col gap-[6.42px] px-[10.71px] py-[6.43px]';

// 문의 행 버튼 틀 (받기 전 스켈레톤 행도 같은 높이, 모서리)
// Figma 수정본(986 문의자 · 유형과 신청 시점)은 이름과 유형, 신청 시점을 한 줄로 묶어 행이 두 줄(75.06px)이다
const inquiryRowClassName = 'flex h-[75.06px] w-full flex-col rounded-[12.387px] border-[1.032px] border-[var(--prot-color-supporting-000000-alpha-0)] pt-[12px] pr-[12.53px] pl-[14px] text-left';

const filters = {
    all: 'all',
    unanswered: 'unanswered',
};

// 칩 폭은 글자를 따른다. 고른 칩은 Figma 에 테두리가 없어서 투명 테두리를 둬 고를 때 크기가 바뀌지 않게 한다
// Figma 수정본은 칩 글자가 Label small SemiBold(12px), 높이 38px 다 (12-10 대조). 글자 양옆은 고른 칩 14px, 고르지 않은 칩 9.032px 로 달라 고를 때 폭이 바뀌지 않게 첫 칩(고른 칩) 값으로 맞췄다
const chipClassName = 'flex h-[38px] flex-none cursor-pointer items-center rounded-[103.225px] border-[1.032px] px-[12.968px] text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] font-semibold whitespace-nowrap';
const selectedChipClassName = 'border-transparent bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)]';
const otherChipClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] text-[color:var(--prot-light-text-secondary)] dark:border-[var(--prot-dark-surface-selected)] dark:text-[color:var(--prot-dark-text-secondary)]';

export default function InquiryPanel() {
    const {form, setForm} = useQueryForm({panel: '', inquiry_id: ''});
    const [filter, setFilter] = useState(filters.all);
    const panelRef = useRef(null);
    const goBack = useGoBack(OWNER_DASHBOARD_PATH);

    const isOpen = form.panel === inquiryPanelKey;
    // 닫을 때는 주소의 inquiry_id 가 같이 비워진다. 사라지는 동안 두 칸 모습이 그대로 남게 마지막으로 고른 문의를 기억해 둔다
    const [selectedInquiryId, setSelectedInquiryId] = useState(form.inquiry_id);
    if (isOpen && form.inquiry_id !== selectedInquiryId) setSelectedInquiryId(form.inquiry_id);
    // 패널은 늘 그려져 있어서 다시 열 때 칩을 처음 값(전체)으로 되돌린다
    const [wasOpen, setWasOpen] = useState(isOpen);
    if (isOpen !== wasOpen) {
        setWasOpen(isOpen);
        if (isOpen) setFilter(filters.all);
    }
    const status = filter === filters.unanswered ? InquiryStatus.PENDING : '';

    // 불러오기 실패 문구는 axiosInstance 가 알림으로 띄운다
    const summaryQuery = useOwnerInquirySummaryQuery({enabled: isOpen});
    const {data, isLoading, isPlaceholderData, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: ['owner', 'inquiries', 'panel', {status}],
        queryFn: ({pageParam}) => ownerInquiriesApi.index({status, page: pageParam, per_page: inquiryPageSize}).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
        enabled: isOpen,
    });
    // 칩을 바꿔 새 목록을 받는 동안(isPlaceholderData)에는 이전 칩의 행 대신 스켈레톤을 둔다
    const isListLoading = isLoading || isPlaceholderData;

    useOverlayLock(isOpen, panelRef);

    const chips = [
        {key: filters.all, label: '전체'},
        {key: filters.unanswered, label: '미응답'},
    ];

    return (
        // 닫을 때만 visibility 전환을 둬서 다 사라진 뒤에 숨긴다. 열 때도 두면 첫 프레임이 숨김이라 초점을 옮길 수 없다
        <div className={`fixed inset-0 z-50 ${isOpen ? 'visible' : 'invisible transition-[visibility] duration-300'}`}>
            <div className={`absolute inset-0 transition-opacity duration-300 ${isOpen ? `opacity-100 ${openEasingClassName}` : `opacity-0 ${closeEasingClassName}`}`}>
                <div className="absolute inset-0 bg-[rgba(0,0,0,0.45)] dark:bg-[rgba(19,19,19,0.45)]"/>
                <div
                    ref={panelRef}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="inquiry-panel-title"
                    tabIndex={-1}
                    className="absolute top-0 right-0 flex h-full max-w-full outline-none"
                >
                    <div className="flex h-full w-[317.19px] flex-none flex-col border-r-[0.688px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
                        <div className="flex flex-none items-start">
                            <PanelBackButton onClick={goBack} ariaLabel="뒤로가기" className="mt-[20.89px] ml-[19.29px]"/>
                            <div className="mt-[17.28px] ml-[8.59px] min-w-0 flex-1 pr-[19px]">
                                <h2 id="inquiry-panel-title" className="truncate text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] font-extrabold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">회원 문의</h2>
                                <p className={`mt-[3px] truncate ${bodySmallClassName} font-normal text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>회원 앱에서 접수된 요청</p>
                            </div>
                        </div>

                        <div className="mt-[5.38px] ml-[19px] flex flex-none gap-[6px]">
                            {chips.map(chip => {
                                const isSelected = chip.key === filter;
                                return (
                                    <button key={chip.key} type="button" aria-pressed={isSelected} onClick={() => setFilter(chip.key)} className={`${chipClassName} gap-[4px] ${isSelected ? selectedChipClassName : otherChipClassName}`}>
                                        {chip.label}
                                        {/* 미응답 숫자를 받기 전에는 숫자 자리에 스켈레톤을 두고, 받지 못하면 칩 이름만 둔다 */}
                                        {chip.key === filters.unanswered && summaryQuery.isLoading && <CountSkeleton/>}
                                        {chip.key === filters.unanswered && summaryQuery.data !== undefined && <span>{summaryQuery.data.pending_count}</span>}
                                    </button>
                                );
                            })}
                        </div>

                        {isListLoading && (
                            <ul aria-busy="true" className={`overflow-hidden ${listClassName}`}>
                                {Array.from({length: skeletonInquiryCount}, (_, index) => (
                                    <li key={index} className={`flex-none ${inquiryRowClassName}`}>
                                        {/* 이름과 유형 한 줄, 문의 제목 한 줄 */}
                                        <span className="mt-[3px] flex gap-[8px]">
                                            <Skeleton className="h-[14px] w-[40px] rounded-[4px]"/>
                                            <Skeleton className="h-[14px] w-[100px] rounded-[4px]"/>
                                        </span>
                                        <Skeleton className="mt-[15px] h-[14px] w-[80%] rounded-[4px]"/>
                                    </li>
                                ))}
                            </ul>
                        )}
                        {!isListLoading && data !== undefined && getTotal(data) === 0 && (
                            <EmptyNotice className="mt-[16px] px-[22px]">{filter === filters.unanswered ? inquiryEmptyText.unanswered : inquiryEmptyText.all}</EmptyNotice>
                        )}
                        {!isListLoading && data !== undefined && getTotal(data) > 0 && (
                            <ul className={`overflow-y-auto overscroll-contain ${listClassName}`}>
                                <InfiniteList data={data} renderer={inquiry => {
                                    const isSelected = String(inquiry.id) === selectedInquiryId;
                                    return (
                                        <li key={inquiry.id} className="flex-none">
                                            <button
                                                type="button"
                                                aria-current={isSelected ? 'true' : undefined}
                                                onClick={() => setForm({inquiry_id: String(inquiry.id)})}
                                                className={`cursor-pointer ${inquiryRowClassName}`}
                                            >
                                                <span className="flex items-center">
                                                    {/* 이름과 유형, 신청 시점을 8px 간격 한 줄로 둔다. 이름은 짧게 두고 유형 줄이 먼저 말줄임한다 */}
                                                    <span className="flex min-w-0 flex-1 items-center gap-[8px] pr-[8px]">
                                                        <span className={`max-w-[50%] flex-none truncate ${bodySmallClassName} font-semibold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`}>{getInquiryAuthorName(inquiry)}</span>
                                                        <span className="min-w-0 truncate text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-bodysmall-lineheight)] font-normal text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">
                                                            {FormatInquiryType[inquiry.type]}, {formatReceivedTime(inquiry.created_at)}
                                                        </span>
                                                    </span>
                                                    {/* 응답 대기 표시 점. 첫 줄 가운데 높이다 */}
                                                    <span className={`size-[7.504px] flex-none rounded-[3.757px] ${inquiry.status === InquiryStatus.PENDING ? 'bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]' : ''}`}/>
                                                </span>
                                                {/* 문의 제목은 회원이 쓴 글이라 길면 한 줄로 자른다 */}
                                                <span className={`mt-[9px] block truncate ${bodySmallClassName} ${isSelected
                                                    ? 'font-semibold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]'
                                                    : 'font-normal text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]'}`}>
                                                    {inquiry.title}
                                                </span>
                                            </button>
                                        </li>
                                    );
                                }}/>
                                <li className="flex-none">
                                    <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
                                </li>
                            </ul>
                        )}
                    </div>

                    {/* 고른 문의가 바뀌면 쓰던 답변을 비운다 */}
                    {/* 닫히는 동안에도 두 칸 모습이 남게 그려 두지만, 닫힌 동안에는 상세를 받지 않는다 (지점을 바꾼 뒤 이전 지점 문의를 다시 받지 않게) */}
                    {selectedInquiryId && <InquiryDetail key={selectedInquiryId} inquiryId={selectedInquiryId} isEnabled={isOpen}/>}
                </div>
            </div>
        </div>
    );
}
