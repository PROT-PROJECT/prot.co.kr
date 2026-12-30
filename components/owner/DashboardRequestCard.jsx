'use client';

import {Suspense} from "react";
import Link from "next/link";
import {useQuery} from "@tanstack/react-query";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import CountSkeleton from "@/components/owner/CountSkeleton";
import {cardClassName} from "@/components/owner/ownerClassNames";
import useQueryForm from "@/hooks/useQueryForm";
import {OWNER_DASHBOARD_PATH} from "@/lib/util/constants";

// 대시보드(1:88) 헬스장 문의 내역, 회원 상담 신청 내역 카드 (Figma 수정본 1:225. 두 카드가 제목 탭 하나로 합쳐졌다, DashboardRequestTabsCard)
// Figma 에 전체, 미응답 칩끼리의 연결은 없지만 선택, 비선택 모습이 모두 있어서 눌러 고를 수 있게 한다. 미응답은 빨간 점(응답 대기)이 있는 행만 보여 준다
//   칩 숫자와 행은 쓰는 쪽(DashboardInquiryCard, DashboardConsultationCard)이 넘긴 source 로 받는다. 미응답 칩은 그 source 의 미응답 status 로 목록을 다시 부른다 (03 프론트 연동)
//   칩은 카드 안 거르기라 주소에 두지 않는다 (useQueryForm syncUrl false. 주소 쿼리는 문의 패널이 쓴다)
// 받기 전과 칩을 바꿔 새로 받는 동안에는 칩 숫자와 행 자리에 스켈레톤을 두고, 행이 없으면 행 자리에 안내 한 줄을 둔다. 받지 못하면 그 자리를 비운다 (안내는 axiosInstance 가 띄운다)
// Figma 가 행마다 조금씩 다르게 그린 것은 많은 행 기준으로 통일한다
//   행 높이: 63px (두 번째 행만 64px)
//   첫 행 내용 줄: 다른 행처럼 이름 아래 0.67px (밝은 문의 카드 첫 행만 List 인스턴스라 3px 아래)
//   시간 글자: 수정본은 시간과 확인 버튼을 한 줄(상대 시각 · 문의 액션 980 묶음)로 묶어 확인 버튼 가운데 높이다. 확인 버튼과 6px 간격 (N시간 전 행만 4px)
//   마지막 행의 시간(어제): Figma 는 행 밖 카드에 따로 그렸는데 다른 행처럼 행 안에 둔다
// 내용 줄은 Figma 에서 확인 버튼 아래까지 이어진 자리라 긴 글이면 버튼과 겹친다. 시간, 확인 버튼 앞에서 말줄임한다

// 칩은 수정본 PROT / Controls (Size=Small) 38px, 글자 LabelSmall SemiBold 12px, 테두리 안쪽 8px 이다
const chipClassName = 'flex h-[38px] min-w-[44px] flex-none cursor-pointer items-center justify-center rounded-[100px] border px-[7px] text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] font-semibold whitespace-nowrap';
// 고른 칩은 Figma 에 테두리가 없다. 고를 때 크기가 바뀌지 않게 투명 테두리를 둔다
const selectedChipClassName = 'border-transparent bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';
const otherChipClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] text-[color:var(--prot-light-text-secondary)] dark:border-[var(--prot-dark-surface-selected)] dark:text-[color:var(--prot-dark-text-secondary)]';

const confirmClassName = 'mt-[16.5px] ml-[6px] flex h-[30px] w-[50.08px] flex-none cursor-pointer items-center justify-center rounded-[10px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] font-semibold whitespace-nowrap text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

// 카드 행 수 (03 화면별 API 97 per_page 5). 받기 전 스켈레톤 행 수도 같다
const dashboardRequestRowCount = 5;

// 유형 칩 (시안 20 대시보드, 회원 문의 목록)
export const requestTagClassName = 'min-w-0 truncate rounded-[8px] bg-[var(--prot-color-supporting-f7f7f7)] px-[8px] py-[3px] text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] font-medium text-[color:var(--prot-light-text-secondary)] dark:bg-[var(--prot-dark-border-default)] dark:text-[color:var(--prot-dark-text-secondary)]';

const rowClassName = 'flex h-[63px] items-start border-b-[0.667px] border-[var(--prot-color-supporting-0f172a-alpha-7)] pl-[1px] last:border-b-0 dark:border-[var(--prot-dark-border-default)]';

/*
 * header: 카드 제목 줄 (문의, 상담 탭. DashboardRequestTabsCard), emptyText: 행이 없을 때의 안내 {all, unanswered}
 * confirmHrefPrefix: 확인 버튼이 여는 주소 앞부분 (뒤에 행 id 를 붙인다), onConfirm(row): 주소 대신 확인 버튼을 누를 때 부르는 함수 (둘 중 하나만 준다)
 * viewAllLabel, viewAllHref: 카드 아래 모두 보기 링크
 * source: 칩 숫자와 행을 받는 방법
 *   pendingStatus: 미응답 칩이 보내는 status 값
 *   countsQueryKey, fetchCounts, selectCounts: 칩 숫자 쿼리와 응답을 {total, unanswered} 로 바꾸는 함수
 *   listQueryKey, fetchRows(params), selectRows: 행 쿼리(params 는 status, per_page)와 응답을 [{id, name, message 또는 tag, time, isUnanswered}] 로 바꾸는 함수 (상담 카드는 onConfirm 에 넘길 consultation 도 담는다)
 *     tag 가 있는 행(문의)은 이름 옆에 칩 하나, 없으면 이름 아래 message 한 줄이다
 * useQueryForm 이 주소 쿼리 훅(nuqs)을 써서 Suspense 로 감싼다. 기다리는 동안은 받기 전 모습을 그린다
 */
export default function DashboardRequestCard({source, ...cardProps}) {
    return (
        <Suspense fallback={<RequestCardView {...cardProps} isCountsLoading counts={null} isRowsLoading rows={null} isUnansweredOnly={false} onUnansweredOnlyChange={() => {}}/>}>
            <RequestCardContent source={source} {...cardProps}/>
        </Suspense>
    );
}

function RequestCardContent({source, ...cardProps}) {
    const {form, setForm} = useQueryForm({status: ''}, {syncUrl: false});
    const params = {...form, per_page: dashboardRequestRowCount};

    // 불러오기 실패 문구는 axiosInstance 가 알림으로 띄운다
    const countsQuery = useQuery({
        queryKey: source.countsQueryKey,
        queryFn: source.fetchCounts,
        select: source.selectCounts,
    });
    const listQuery = useQuery({
        queryKey: [...source.listQueryKey, params],
        queryFn: () => source.fetchRows(params),
        select: source.selectRows,
    });

    return (
        <RequestCardView
            {...cardProps}
            isCountsLoading={countsQuery.isLoading}
            counts={countsQuery.data === undefined ? null : countsQuery.data}
            // 칩을 바꿔 새 목록을 받는 동안(isPlaceholderData)에는 이전 칩의 행 대신 스켈레톤을 둔다
            isRowsLoading={listQuery.isLoading || listQuery.isPlaceholderData}
            rows={listQuery.data === undefined ? null : listQuery.data}
            isUnansweredOnly={form.status === source.pendingStatus}
            onUnansweredOnlyChange={isUnansweredOnly => setForm({status: isUnansweredOnly ? source.pendingStatus : ''})}
        />
    );
}

// 카드 모양. counts, rows 는 받지 못했으면 null 이다
function RequestCardView({header, emptyText, confirmHrefPrefix, onConfirm, viewAllLabel, viewAllHref, isCountsLoading, counts, isRowsLoading, rows, isUnansweredOnly, onUnansweredOnlyChange}) {
    // 문의 패널은 같은 화면 위에 띄우는 것이라 화면 맨 위로 올리지 않는다
    const isSamePageLink = viewAllHref.startsWith(OWNER_DASHBOARD_PATH);

    const chips = [
        {isUnanswered: false, label: '전체', getCount: () => counts.total},
        {isUnanswered: true, label: '미응답', getCount: () => counts.unanswered},
    ];

    return (
        <section className={`flex min-w-0 flex-col pt-[16.58px] pr-[21px] pb-[14.08px] pl-[19px] ${cardClassName}`}>
            {header}

            <div className="mt-[30.34px] ml-[0.19px] flex gap-[var(--prot-shared-itemspacing-6,6px)]">
                {chips.map(chip => {
                    const isSelected = chip.isUnanswered === isUnansweredOnly;
                    return (
                        <button key={chip.label} type="button" aria-pressed={isSelected} onClick={() => onUnansweredOnlyChange(chip.isUnanswered)} className={`${chipClassName} gap-[4px] ${isSelected ? selectedChipClassName : otherChipClassName}`}>
                            {/* 숫자를 받기 전에는 숫자 자리에 스켈레톤을 두고, 받지 못하면 칩 이름만 둔다 */}
                            {isCountsLoading && <>{chip.label}<CountSkeleton/></>}
                            {!isCountsLoading && (counts === null ? chip.label : `${chip.label} ${chip.getCount()}`)}
                        </button>
                    );
                })}
            </div>

            {isRowsLoading && (
                <ul aria-busy="true" className="mt-[5.08px] flex flex-1 flex-col gap-[8px]">
                    {Array.from({length: dashboardRequestRowCount}, (_, index) => (
                        <li key={index} className={rowClassName}>
                            <div className="min-w-0 flex-1 pt-[13.92px] pr-[8px]">
                                <Skeleton className="h-[14px] w-[60px] rounded-[4px]"/>
                                <Skeleton className="mt-[6.67px] h-[14px] w-[70%] rounded-[4px]"/>
                            </div>
                            <Skeleton className="mt-[16.5px] h-[30px] w-[50.08px] flex-none rounded-[10px]"/>
                            <span className="ml-[14.92px] w-[7px] flex-none"/>
                        </li>
                    ))}
                </ul>
            )}
            {/* 받지 못하면(rows null) 행 자리를 비운다 */}
            {!isRowsLoading && rows !== null && rows.length === 0 && (
                <EmptyNotice className="mt-[17px] flex-1">{isUnansweredOnly ? emptyText.unanswered : emptyText.all}</EmptyNotice>
            )}
            {!isRowsLoading && rows !== null && rows.length > 0 && (
                <ul className="mt-[5.08px] flex flex-1 flex-col gap-[8px]">
                    {rows.map(row => (
                        <li key={row.id} className={rowClassName}>
                            <div className={`min-w-0 flex-1 pr-[8px] ${row.tag === undefined ? 'pt-[11.92px]' : 'flex items-center gap-[12px] self-center'}`}>
                                <p className={`truncate text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] font-semibold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)] ${row.tag === undefined ? '' : 'max-w-[50%] flex-none'}`}>{row.name}</p>
                                {row.tag === undefined
                                    ? <p className="mt-[0.67px] truncate text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] font-normal text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{row.message}</p>
                                    : <p className={requestTagClassName}>{row.tag}</p>}
                            </div>
                            <p className="mt-[22.5px] flex-none text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] font-normal whitespace-nowrap text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">{row.time}</p>
                            {confirmHrefPrefix ? (
                                <Link href={`${confirmHrefPrefix}${row.id}`} scroll={false} title={row.title} aria-label={row.title && `확인 ${row.title}`} className={confirmClassName}>확인</Link>
                            ) : (
                                <button type="button" aria-haspopup="dialog" onClick={() => onConfirm(row)} className={confirmClassName}>확인</button>
                            )}
                            {/* 응답 대기 표시 점. 점이 없는 행도 자리를 두어 확인 버튼 자리가 같다 */}
                            <span className="mt-[28.25px] ml-[14.92px] size-[7px] flex-none">
                                {row.isUnanswered && <span className="block size-[7px] rounded-[var(--prot-shared-cornerradius-7,7px)] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]"/>}
                            </span>
                        </li>
                    ))}
                </ul>
            )}

            <Link href={viewAllHref} scroll={!isSamePageLink} className="mt-[17.92px] ml-[1px] self-center text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] font-bold whitespace-nowrap text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]">
                {viewAllLabel}
            </Link>
        </section>
    );
}
