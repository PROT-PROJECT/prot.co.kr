'use client';

import Link from "next/link";
import {useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import ThemeImg from "@/components/ThemeImg";
import OwnerSelect, {selectChevronClassName, selectGroupClassName} from "@/components/owner/OwnerSelect";
import SettlementCloseModal from "@/components/owner/SettlementCloseModal";
import SettlementHoldModal from "@/components/owner/SettlementHoldModal";
import SettlementRecordModal from "@/components/owner/SettlementRecordModal";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import useQueryForm from "@/hooks/useQueryForm";
import ownerSettlementsApi from "@/lib/api/owner/ownerSettlementsApi";
import {formatDate, formatDateTime} from "@/lib/util/utils";
import {
    bodySmallClassName,
    borderColorClassName,
    brandTextClassName,
    captionClassName,
    cardClassName,
    primaryTextClassName,
    secondaryTextClassName,
    surfaceClassName,
    tableHeaderLabelClassName,
} from "@/components/owner/ownerClassNames";

// 월 정산. Figma 27 / 수업료와 월 정산의 마감 범위 검토(2186-55493), 마감 후 지급 현황(2186-55967). 수업 원장, 보류 내역 탭은 18번 시안(1876-36039, 1876-36277)
// 수업료는 회당 단가 x 지급률이고 트레이너별 월 합계에서 한 번만 반올림한다 (서버가 계산한 값을 그대로 보인다)
// 정산표 미확인 트레이너도 마감에 넣고, 수강 확인 대기와 미해결 이의(회원, 트레이너), 대표 보류 수업의 금액만 뺀다
// 시안에 있지만 서버에 없는 값은 자리만 그리고 0 또는 - 로 보인다: 공제액, 상품, 회당 단가, 적용 비율, 지급 기록과 정정 이력

export const employmentTypeLabels = {EMPLOYEE: '근로계약', FREELANCE: '위탁계약'};

const typeLabels = {NO_SHOW: '노쇼', LATE_CANCEL: '기한 후 취소'};

// 보류(HELD)는 트레이너가 낸 이의와 대표가 직접 한 보류로 나뉜다. 미해결 이의는 회원 이의와 트레이너 이의다
const isObjected = lesson => lesson.state === 'HELD' && lesson.held_by === 'TRAINER';
const isDisputed = lesson => lesson.state === 'DISPUTED' || isObjected(lesson);
const isOwnerHeld = lesson => lesson.state === 'HELD' && !isObjected(lesson);
const isPending = lesson => lesson.state === 'PENDING';

const lessonStatus = lesson => {
    const typeLabel = typeLabels[lesson.type];
    const withType = label => (typeLabel ? `${typeLabel} · ${label}` : label);

    if (lesson.state === 'HELD') return [withType(isObjected(lesson) ? '트레이너 이의' : '보류'), true];
    if (lesson.state === 'PENDING') return ['수강 확인 대기', false];
    if (lesson.state === 'DISPUTED') return ['회원 이의', true];
    if (lesson.state === 'CONFIRMED') return [withType('확정'), false];
    if (lesson.type === 'NO_SHOW') return ['노쇼 차감', true];
    return [typeLabel ?? '수업 확인', false];
};

const monthCount = 12;

// 이번달부터 지난 12개월 ('2026-12')
const getMonthOptions = () => {
    const [year, month] = formatDate(new Date()).split('-').map(Number);

    return Array.from({length: monthCount}, (_, index) => {
        const date = new Date(Date.UTC(year, month - 1 - index, 1));
        const value = date.toISOString().slice(0, 7);
        return {value, label: `${date.getUTCFullYear()}년 ${date.getUTCMonth() + 1}월`};
    });
};

const won = amount => `${amount.toLocaleString()}원`;

const tabs = [{key: 'sheet', label: '정산표'}, {key: 'ledger', label: '수업 원장'}, {key: 'held', label: '보류 내역'}];

const heldStates = ['HELD', 'PENDING', 'DISPUTED'];

// 정산표 칸. 트레이너, 수업, 사전 확인, 세전 정산액, 공제액, 보류액, 예상 지급액, 마감 범위, 상세 (시안 칸 너비 비율)
const sheetColumnsClassName = 'grid grid-cols-[130fr_86fr_94fr_130fr_136fr_120fr_146fr_136fr_130fr] items-center text-center';

// 수업 원장 칸. 수업 일시, 회원, 담당 트레이너, 상품, 처리 상태, 회당 단가, 적용 비율, 수업료, 상세
const ledgerColumnsClassName = 'grid grid-cols-9 items-center text-center';

const headerRowClassName = 'h-[48px] rounded-[10px] bg-[var(--prot-color-surface-canvas)] dark:bg-[var(--prot-dark-background-secondary)]';

const tableCardClassName = `mt-[22px] overflow-x-auto px-[16px] pt-[11px] ${cardClassName}`;

const badgeClassName = `inline-flex h-[28px] items-center rounded-[8px] px-[10px] font-semibold whitespace-nowrap ${captionClassName}`;

const redFillClassName = 'bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';

const greyBackgroundClassName = 'bg-[rgba(15,23,42,0.04)] dark:bg-[rgba(255,255,255,0.08)]';

const greyFillClassName = `${greyBackgroundClassName} ${secondaryTextClassName}`;

const redTextClassName = 'text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-brand-primary)]';

const rowButtonClassName = `inline-flex h-[32px] min-w-[90px] cursor-pointer items-center justify-center rounded-[10.67px] border px-[10px] font-semibold whitespace-nowrap disabled:cursor-default disabled:opacity-40 ${captionClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`;

const headerButtonClassName = `flex h-[40px] min-w-[134px] cursor-pointer items-center justify-center rounded-[12px] border px-[16px] font-bold whitespace-nowrap disabled:cursor-default disabled:opacity-40 ${bodySmallClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`;

const headerRedButtonClassName = `flex h-[40px] min-w-[142px] cursor-pointer items-center justify-center rounded-[12px] px-[16px] font-bold whitespace-nowrap disabled:cursor-default disabled:opacity-40 ${bodySmallClassName} ${redFillClassName}`;

export default function SettlementBoard() {
    const {form, setForm} = useQueryForm({month: ''});
    const monthOptions = getMonthOptions();
    const month = form.month || monthOptions[0].value;
    const queryClient = useQueryClient();
    const [holdLesson, setHoldLesson] = useState(null);
    const [isCloseOpen, setIsCloseOpen] = useState(false);
    const [recordLesson, setRecordLesson] = useState(null);
    const [tab, setTab] = useState('sheet');

    const query = useQuery({
        queryKey: ['owner', 'settlements', month],
        queryFn: () => ownerSettlementsApi.index({month}).then(response => response.data.data),
        // 달을 바꾸면 새 값이 올 때까지 이전 달 값(QueryProvider 의 keepPreviousData) 대신 자리를 그린다
        placeholderData: undefined,
    });
    const refresh = () => queryClient.invalidateQueries({queryKey: ['owner', 'settlements']});

    // 실패 문구는 axiosInstance 가 알림으로 띄운다. 다른 곳에서 먼저 바꾼 경우가 있어 실패해도 다시 받는다
    const closeMutation = useMutation({
        mutationFn: values => ownerSettlementsApi.close(values),
        onSuccess: () => setIsCloseOpen(false),
        onSettled: refresh,
    });
    const holdMutation = useMutation({
        mutationFn: ({lessonId, reason}) => ownerSettlementsApi.hold(lessonId, {reason}),
        onSuccess: () => setHoldLesson(null),
        // 다시 받기를 기다리지 않는다. 기다리면 그 뒤에야 사유가 비워져 다음 보류 창에 앞 사유가 보인다
        onSettled: () => {
            refresh();
        },
    });
    const releaseMutation = useMutation({
        mutationFn: lessonId => ownerSettlementsApi.release(lessonId),
        onSettled: refresh,
    });

    const data = query.data;
    const {data: center} = useOwnerCenterQuery();
    const readyCount = data?.trainers.reduce((sum, trainer) => sum + trainer.ready_count, 0) ?? 0;
    const hasMissingRate = data?.trainers.some(trainer => trainer.ready_count > 0 && trainer.pay_rate === null) ?? false;
    const monthLabel = `${Number(month.slice(5))}월`;
    const isClosed = data !== undefined && data.closed_at !== null;
    const blockedReason = data === undefined ? null
        : !data.is_ended ? `${monthLabel}이 끝난 뒤 마감할 수 있어요. 지금 금액은 바뀔 수 있어요.`
        : hasMissingRate ? '지급률을 정하지 않은 트레이너가 있어 마감할 수 없어요. 정산 조건 설정에서 정해 주세요.'
        : readyCount === 0 ? '지금 마감할 수업이 없어요.'
        : null;
    const previousMonth = monthOptions[monthOptions.findIndex(option => option.value === month) + 1];

    const lessons = data === undefined ? [] : data.trainers.flatMap(trainer => trainer.lessons.map(lesson => ({...lesson, trainer_name: trainer.name})));
    const heldLessons = lessons.filter(lesson => heldStates.includes(lesson.state));
    const rows = data?.trainers.map(trainer => ({
        trainer,
        disputedCount: trainer.lessons.filter(isDisputed).length,
        holdCount: trainer.lessons.filter(isOwnerHeld).length,
        pendingCount: trainer.lessons.filter(isPending).length,
    })) ?? [];
    // 종류별 금액과 정산표 확인 여부는 새 서버만 준다. 없으면 건수만 보인다
    const sumAmount = (...keys) => data.trainers.every(trainer => keys.every(key => trainer[key] !== undefined))
        ? data.trainers.reduce((sum, trainer) => sum + keys.reduce((part, key) => part + trainer[key], 0), 0)
        : null;
    const hasSheets = data?.trainers.every(trainer => trainer.sheet_confirmed !== undefined) ?? false;
    const summary = data === undefined ? null : {
        trainerCount: data.trainers.length,
        readyCount,
        readyAmount: data.ready_amount,
        confirmedAmount: data.confirmed_amount,
        heldAmount: data.held_amount,
        totalAmount: data.ready_amount + data.confirmed_amount + data.held_amount,
        confirmedSheetCount: hasSheets ? data.trainers.filter(trainer => trainer.sheet_confirmed).length : null,
        unconfirmedNames: hasSheets ? data.trainers.filter(trainer => trainer.ready_count > 0 && !trainer.sheet_confirmed).map(trainer => trainer.name) : [],
        pending: {count: lessons.filter(isPending).length, amount: sumAmount('pending_amount')},
        disputes: lessons.filter(isDisputed).map(lesson => ({...lesson, isObjected: isObjected(lesson)})),
        disputedAmount: sumAmount('disputed_amount', 'objected_amount'),
        ownerHold: {count: lessons.filter(isOwnerHeld).length, amount: sumAmount('hold_amount')},
    };
    const cards = summary === null ? [] : [
        ['세전 정산액', summary.totalAmount, `${center?.name ? `${center.name} / ` : ''}트레이너 ${summary.trainerCount}명`],
        ['공제액', 0, '고정 공제 0건'],
        ['보류액', summary.heldAmount, [
            `회원 이의로 보류 ${summary.disputes.filter(lesson => !lesson.isObjected).length}건`,
            `수강 확인 대기 ${summary.pending.count}건`,
            summary.disputes.some(lesson => lesson.isObjected) && `트레이너 이의 ${summary.disputes.filter(lesson => lesson.isObjected).length}건`,
            summary.ownerHold.count > 0 && `보류 ${summary.ownerHold.count}건`,
        ].filter(Boolean).join(' / ')],
        isClosed ? ['확정 지급액', summary.confirmedAmount, '지급 완료 -명 / 미지급 -명'] : ['예상 지급액', summary.readyAmount + summary.confirmedAmount, '보류액과 공제액 제외'],
    ];

    // 확인창에 보인 합계와 건수를 같이 보낸다. 그 사이 대상이 바뀌면 서버가 확정하지 않는다
    const confirmClose = () => closeMutation.mutate({month, expected_amount: data.ready_amount, expected_count: readyCount});

    const lessonAction = lesson => (
        <button type="button" disabled={releaseMutation.isPending} onClick={() => (lesson.state === 'CONFIRMED' ? setRecordLesson(lesson) : lesson.state === 'HELD' ? releaseMutation.mutate(lesson.id) : setHoldLesson(lesson))} className={rowButtonClassName}>
            {lesson.state === 'CONFIRMED' ? '내역' : lesson.state === 'HELD' ? '보류 해제' : '보류'}
        </button>
    );

    return (
        <>
            <div className="flex flex-wrap items-start justify-between gap-[12px]">
                <div className="min-w-0 pl-[10px]">
                    <h1 className={`font-bold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] ${primaryTextClassName}`}>
                        {monthLabel} 정산{data !== undefined && ` / ${isClosed ? '마감 완료' : '마감 검토'}`}
                    </h1>
                    {data !== undefined && (
                        <p className={`mt-[4px] pl-[10px] break-keep ${bodySmallClassName} ${secondaryTextClassName}`}>
                            {isClosed ? '마감한 금액입니다. 지급 기록 기능은 준비 중이에요.' : '정산표를 확인하지 않은 트레이너도 마감에 포함합니다. 수강 확인 대기·이의·보류 수업의 금액만 제외합니다.'}
                        </p>
                    )}
                    {data !== undefined && (
                        <p className={`pl-[10px] ${bodySmallClassName} ${secondaryTextClassName}`}>
                            정산 기간 {data.started_on.replaceAll('-', '.')} ~ {data.ended_on.replaceAll('-', '.')}{isClosed ? ` · ${formatDateTime(data.closed_at, '.')} 에 마감` : ` · 마감 예정일 ${data.due_on.replaceAll('-', '.')}`}
                        </p>
                    )}
                </div>
                <div className="flex flex-wrap items-center gap-[12px] pt-[5px]">
                    <div className={`relative ${selectGroupClassName}`}>
                        <OwnerSelect id="settlement-month" label="정산 월" isLabelHidden value={month} options={monthOptions} onChange={value => setForm({month: value})} className={`flex h-[40px] min-w-[131px] items-center rounded-[12px] border pr-[38px] pl-[16px] text-left font-bold ${bodySmallClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`}>
                            <span className="min-w-0 truncate">{monthOptions.find(option => option.value === month)?.label ?? month}</span>
                        </OwnerSelect>
                        <ThemeImg className={`pointer-events-none absolute top-1/2 right-[12px] size-[18px] -translate-y-1/2 ${selectChevronClassName}`} src="/images/owner-common/icon_select.svg" darkSrc="/images/owner-common/icon_select_dark.svg" width={18} height={18} alt=""/>
                    </div>
                    {isClosed ? (
                        <>
                            <button type="button" disabled={previousMonth === undefined} onClick={() => setForm({month: previousMonth.value})} className={headerButtonClassName}>지난달 내역</button>
                            {readyCount > 0 && <button type="button" onClick={() => setIsCloseOpen(true)} className={headerButtonClassName}>추가 확정</button>}
                            <button type="button" disabled className={headerRedButtonClassName}>지급 기록</button>
                        </>
                    ) : (
                        <>
                            <Link href="/owner/settings/settlement" className={headerButtonClassName}>정산 조건 설정</Link>
                            <button type="button" disabled={data === undefined} onClick={() => setIsCloseOpen(true)} className={headerRedButtonClassName}>마감 범위 확인</button>
                        </>
                    )}
                </div>
            </div>

            {query.isLoading && <Skeleton className="mt-[30px] h-[260px] w-full rounded-[18px]"/>}

            {data !== undefined && (
                <>
                    <dl className="mt-[30px] grid gap-[12px] sm:grid-cols-2 xl:grid-cols-4">
                        {cards.map(([label, amount, caption], index) => (
                            <div key={label} className={`h-[122px] px-[24px] pt-[16px] ${cardClassName}`}>
                                <dt className={`font-semibold ${bodySmallClassName} ${secondaryTextClassName}`}>{label}</dt>
                                <dd className={`mt-[7px] truncate font-bold tracking-[-0.03em] text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] ${index === 0 ? 'text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-brand-primary)]' : primaryTextClassName}`}>{won(amount)}</dd>
                                <dd className={`mt-[9px] line-clamp-2 break-keep ${captionClassName} ${secondaryTextClassName}`}>{caption}</dd>
                            </div>
                        ))}
                    </dl>

                    <div role="tablist" aria-label="정산 보기" className="mt-[27px] flex flex-wrap gap-[14px]">
                        {tabs.map(item => {
                            const isSelected = item.key === tab;
                            return (
                                <button
                                    key={item.key}
                                    type="button"
                                    role="tab"
                                    aria-selected={isSelected}
                                    onClick={() => setTab(item.key)}
                                    className={`flex h-[38px] cursor-pointer items-center rounded-full border px-[20px] font-semibold ${bodySmallClassName} ${isSelected ? `border-transparent ${redFillClassName}` : `${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`}`}
                                >
                                    {item.key === 'held' ? `${item.label} ${heldLessons.length}` : item.label}
                                </button>
                            );
                        })}
                    </div>

                    {tab === 'sheet' && (
                        <section aria-label="트레이너별 정산표" className={tableCardClassName}>
                            <div role="table" className="min-w-[860px]">
                                <div role="row" className={`${sheetColumnsClassName} ${headerRowClassName}`}>
                                    {['트레이너', '수업', '사전 확인', '세전 정산액', '공제액', '보류액', isClosed ? '확정 지급액' : '예상 지급액', isClosed ? '지급 상태' : '마감 범위', '상세'].map(label => <span key={label} role="columnheader" className={tableHeaderLabelClassName}>{label}</span>)}
                                </div>
                                {rows.map(({trainer, disputedCount, holdCount, pendingCount}) => {
                                    const payable = trainer.ready_amount + trainer.confirmed_amount;
                                    const isHeld = trainer.held_count > 0;
                                    return (
                                        <div key={trainer.trainer_id} role="row" className={`${sheetColumnsClassName} h-[68px] border-b ${bodySmallClassName} ${primaryTextClassName} ${borderColorClassName}`}>
                                            <span role="cell" className="flex min-w-0 flex-col items-center">
                                                <span className="max-w-full truncate font-bold">{trainer.name}</span>
                                                <span className={`max-w-full break-keep ${captionClassName} ${secondaryTextClassName}`}>{isClosed && '현재 설정: '}{employmentTypeLabels[trainer.employment_type] ?? '고용 형태 미설정'}{trainer.pay_rate !== null && ` · 지급률 ${trainer.pay_rate}%`}</span>
                                                {!isClosed && trainer.pay_rate === null && <Link href="/owner/settings/settlement" className={`${captionClassName} ${brandTextClassName}`}>지급률 미설정 (100%)</Link>}
                                            </span>
                                            <span role="cell">{trainer.ready_count + trainer.confirmed_count + trainer.held_count}회</span>
                                            <span role="cell">{disputedCount > 0 ? `이의 ${disputedCount}건` : trainer.sheet_confirmed === undefined ? '-' : trainer.sheet_confirmed ? '확인' : '미확인'}</span>
                                            <span role="cell">{won(payable + trainer.held_amount)}</span>
                                            <span role="cell">{won(0)}</span>
                                            <span role="cell" className="flex flex-col items-center">
                                                <span>{won(trainer.held_amount)}</span>
                                                {pendingCount > 0 && <span className={`whitespace-nowrap ${captionClassName} ${secondaryTextClassName}`}>수강 확인 대기 {pendingCount}건</span>}
                                                {holdCount > 0 && <span className={`${captionClassName} ${secondaryTextClassName}`}>보류 {holdCount}건</span>}
                                            </span>
                                            <span role="cell" className="flex flex-col items-center">
                                                <span className="font-bold">{won(isClosed ? trainer.confirmed_amount : payable)}</span>
                                                {isClosed && trainer.ready_amount > 0 && <span className={`${captionClassName} ${brandTextClassName}`}>추가 확정 {won(trainer.ready_amount)}</span>}
                                            </span>
                                            <span role="cell">
                                                {isClosed
                                                    ? <span className={`${badgeClassName} ${greyFillClassName}`}>-</span>
                                                    : <span className={`${badgeClassName} ${isHeld ? redFillClassName : greyFillClassName}`}>{!isHeld ? '마감 포함' : trainer.ready_count + trainer.confirmed_count > 0 ? '일부 보류' : '전부 보류'}</span>}
                                            </span>
                                            <span role="cell">
                                                {isClosed ? <button type="button" disabled className={rowButtonClassName}>지급 기록</button>
                                                    : isHeld ? <button type="button" onClick={() => setTab('held')} className={rowButtonClassName}>{disputedCount > 0 ? '이의 내역' : '보류 내역'}</button>
                                                    : <button type="button" disabled className={rowButtonClassName}>공제 내역</button>}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                            {data.trainers.length === 0 && <EmptyNotice className="mt-[16px]">{monthLabel}에 정산할 수업이 없어요</EmptyNotice>}
                            <TableFooter text={isClosed ? '마감 금액은 잠겨 있습니다. 실제 지급 기록이 있는 경우에만 지급 완료로 표시합니다.' : '보류 중인 수업을 제외한 나머지 금액은 마감할 수 있습니다.'} label="수업 원장 보기" onClick={() => setTab('ledger')}/>
                        </section>
                    )}

                    {tab === 'ledger' && (
                        <section aria-label="수업 원장" className={tableCardClassName}>
                            <div role="table" className="min-w-[860px]">
                                <div role="row" className={`${ledgerColumnsClassName} ${headerRowClassName}`}>
                                    {['수업 일시', '회원', '담당 트레이너', '상품', '처리 상태', '회당 단가', '적용 비율', '수업료', '상세'].map(label => <span key={label} role="columnheader" className={tableHeaderLabelClassName}>{label}</span>)}
                                </div>
                                {lessons.map(lesson => {
                                    const [status, isWarning] = lessonStatus(lesson);
                                    return (
                                        <div key={lesson.id} role="row" className={`${ledgerColumnsClassName} h-[62px] border-b ${bodySmallClassName} ${primaryTextClassName} ${borderColorClassName}`}>
                                            <span role="cell" className="truncate font-bold">{formatDateTime(lesson.started_at, '.').slice(5)}</span>
                                            <span role="cell" className="truncate">{lesson.member_name}</span>
                                            <span role="cell" className="truncate">{lesson.trainer_name}</span>
                                            <span role="cell">-</span>
                                            <span role="cell" title={lesson.hold_reason ?? undefined} className="flex min-w-0 flex-col items-center">
                                                <span className={`${badgeClassName} ${greyBackgroundClassName} ${isWarning ? redTextClassName : secondaryTextClassName}`}>{status}</span>
                                                {lesson.is_changed && <span className={`truncate ${captionClassName} ${brandTextClassName}`}>마감 뒤 수업이 바뀜</span>}
                                            </span>
                                            <span role="cell">-</span>
                                            <span role="cell">-</span>
                                            <span role="cell">{won(lesson.fee)}</span>
                                            <span role="cell">{lessonAction(lesson)}</span>
                                        </div>
                                    );
                                })}
                            </div>
                            {lessons.length === 0 && <EmptyNotice className="mt-[16px]">{monthLabel}에 정산할 수업이 없어요</EmptyNotice>}
                            <TableFooter text={`최근 처리한 수업 ${lessons.length}건입니다. ${isClosed ? '마감 뒤에 회차를 복구해도 확정한 금액은 바뀌지 않습니다.' : '회차를 복구한 수업은 수업료 합계에서 제외됩니다.'}`} label="보류 내역 보기" onClick={() => setTab('held')}/>
                        </section>
                    )}

                    {tab === 'held' && heldLessons.length === 0 && <EmptyNotice className="mt-[22px]">{monthLabel}에 보류한 수업이 없어요</EmptyNotice>}

                    {tab === 'held' && heldLessons.map(lesson => (
                        <article key={lesson.id} className={`mt-[22px] p-[24px] ${cardClassName}`}>
                            <span className={`${badgeClassName} bg-[var(--prot-color-brand-primary-alpha-4)] ${brandTextClassName}`}>{[typeLabels[lesson.type], isObjected(lesson) ? '트레이너 이의' : null, '정산 보류'].filter(Boolean).join(' · ')}</span>
                            <h2 className={`mt-[14px] font-bold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>
                                {lesson.state === 'DISPUTED' ? '수업을 받지 않았다고 접수한 회원이 있어요.' : lesson.state === 'PENDING' ? '회원 확인을 기다리는 수업이 있어요.' : isObjected(lesson) ? '트레이너가 이의를 낸 수업이 있어요.' : '보류한 수업이 있어요.'}
                            </h2>
                            <p className={`mt-[6px] break-keep ${bodySmallClassName} ${secondaryTextClassName}`}>
                                {lesson.state === 'DISPUTED' ? '접수한 수업은 회차 차감과 정산을 보류합니다. 회원과 트레이너의 기록을 확인해 주세요.' : lesson.state === 'PENDING' ? '회원이 확인하거나 자동으로 확인되면 마감 대상이 됩니다.' : isObjected(lesson) ? `${lesson.hold_reason} (확인한 뒤 보류를 해제하면 마감 대상이 됩니다)` : lesson.hold_reason}
                            </p>
                            <dl className="mt-[20px] grid grid-cols-2 gap-[12px] rounded-[14px] bg-[var(--prot-color-surface-canvas)] p-[18px] sm:grid-cols-5 dark:bg-[var(--prot-dark-background-secondary)]">
                                {[
                                    ['수업 일시', formatDateTime(lesson.started_at, '.').slice(5)],
                                    ['회원', lesson.member_name],
                                    ['트레이너', lesson.trainer_name],
                                    ['회당 단가', '-'],
                                    ['예상 수업료', won(lesson.fee)],
                                ].map(([label, value]) => (
                                    <div key={label} className="min-w-0">
                                        <dt className={`${captionClassName} ${secondaryTextClassName}`}>{label}</dt>
                                        <dd className={`mt-[6px] truncate font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{value}</dd>
                                    </div>
                                ))}
                            </dl>
                            <div className="mt-[24px] flex flex-wrap items-center justify-between gap-[12px]">
                                <p className={`break-keep ${bodySmallClassName} ${secondaryTextClassName}`}>이 수업만 보류하고 나머지 금액은 마감할 수 있습니다.</p>
                                <div className="flex gap-[8px]">
                                    {lessonAction(lesson)}
                                    {lesson.state === 'DISPUTED'
                                        ? <Link href="/owner" className={headerRedButtonClassName}>이의 처리하기</Link>
                                        : <button type="button" onClick={() => setTab('ledger')} className={headerRedButtonClassName}>수업 원장 보기</button>}
                                </div>
                            </div>
                        </article>
                    ))}
                </>
            )}

            <SettlementCloseModal isOpen={isCloseOpen && summary !== null} monthLabel={monthLabel} isClosed={isClosed} summary={summary} blockedReason={blockedReason} isPending={closeMutation.isPending} onConfirm={confirmClose} onShowDisputes={() => { setTab('held'); setIsCloseOpen(false); }} onClose={() => setIsCloseOpen(false)}/>
            <SettlementRecordModal lesson={recordLesson} status={recordLesson && lessonStatus(recordLesson)[0]} onClose={() => setRecordLesson(null)}/>
            <SettlementHoldModal lesson={holdLesson} isPending={holdMutation.isPending} onHold={(reason, onSuccess) => holdMutation.mutate({lessonId: holdLesson.id, reason}, {onSuccess})} onClose={() => setHoldLesson(null)}/>
        </>
    );
}

function TableFooter({text, label, onClick}) {
    return (
        <div className="flex min-h-[106px] flex-wrap items-center justify-between gap-[12px] pr-[10px] pl-[42px]">
            <p className={`break-keep ${bodySmallClassName} ${secondaryTextClassName}`}>{text}</p>
            <button type="button" onClick={onClick} className={`${headerButtonClassName} !min-w-[149px]`}>{label}</button>
        </div>
    );
}
