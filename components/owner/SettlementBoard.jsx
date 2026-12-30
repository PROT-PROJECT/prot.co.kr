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
    settingsCardButtonClassName,
    surfaceClassName,
    tableHeaderLabelClassName,
} from "@/components/owner/ownerClassNames";

// 월 정산. Figma 27 / 수업료와 월 정산 (2186-41869)의 월 정산 / 마감 범위 검토, 마감 후 지급 현황(2186-55493), 미해결 이의 보류(2186-54100) 화면 틀이다
// 수업료는 회당 단가 x 지급률이고 트레이너별 월 합계에서 한 번만 반올림한다 (서버가 계산한 값을 그대로 보인다)
// 시안에 있어도 서버에 없는 값은 그리지 않았다: 공제액(고정 공제), 기본급, 판매수당, 시설 이용료, 지급 기록과 정정 이력, 이의 상세
// 시안의 "미확인 인원도 마감에 포함" 문구는 서버 규칙(회원 확인 대기 수업은 마감 대상이 아님)과 달라 서버 규칙대로 쓴다

export const employmentTypeLabels = {EMPLOYEE: '근로계약', FREELANCE: '위탁계약'};

const lessonTypeLabels = {LESSON: '수업', LATE_CANCEL: '기한 후 취소', NO_SHOW: '노쇼'};

const lessonStateLabels = {CONFIRMED: '확정', READY: '마감 대상', PENDING: '회원 확인 대기', DISPUTED: '회원 이의', HELD: '보류'};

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

// 정산표 칸. 트레이너, 수업, 사전 확인, 세전 정산액, 보류액, 예상 지급액, 마감 범위, 상세
const sheetColumnsClassName = 'grid min-w-[860px] grid-cols-[minmax(0,1.2fr)_minmax(0,0.6fr)_minmax(0,0.9fr)_minmax(0,1.1fr)_minmax(0,0.9fr)_minmax(0,1.1fr)_minmax(0,0.9fr)_minmax(0,0.8fr)] items-center gap-[10px] px-[24px]';

// 수업 원장, 보류 내역 칸. 수업 시간, 트레이너, 회원, 구분, 상태, 수업료, 비고
const ledgerColumnsClassName = 'grid min-w-[860px] grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,0.9fr)_minmax(0,0.9fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1.6fr)] items-center gap-[10px] px-[24px]';

const pillClassName = 'inline-flex h-[24px] w-fit items-center rounded-full px-[10px] font-semibold whitespace-nowrap';

export default function SettlementBoard() {
    const {form, setForm} = useQueryForm({month: ''});
    const monthOptions = getMonthOptions();
    const month = form.month || monthOptions[0].value;
    const queryClient = useQueryClient();
    const [holdLesson, setHoldLesson] = useState(null);
    const [isCloseOpen, setIsCloseOpen] = useState(false);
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
    const readyCount = data?.trainers.reduce((sum, trainer) => sum + trainer.ready_count, 0) ?? 0;
    const hasMissingRate = data?.trainers.some(trainer => trainer.ready_count > 0 && trainer.pay_rate === null) ?? false;
    const monthLabel = `${Number(month.slice(5))}월`;
    const isClosed = data !== undefined && data.closed_at !== null;
    const closeNotice = data === undefined ? ''
        : !data.is_ended ? `${monthLabel}이 끝난 뒤 마감할 수 있어요. 지금 금액은 바뀔 수 있어요.`
        : hasMissingRate ? '지급률을 정하지 않은 트레이너가 있어 마감할 수 없어요.'
        : isClosed ? `${formatDateTime(data.closed_at, '.')} 에 마감했어요. 뒤에 풀린 수업은 추가로 확정할 수 있어요.`
        : `마감 예정일은 ${data.due_on.replaceAll('-', '.')} 이에요. 마감하면 금액이 확정돼요.`;
    const isCloseDisabled = data === undefined || !data.is_ended || hasMissingRate || readyCount === 0 || closeMutation.isPending;

    const lessons = data === undefined ? [] : data.trainers.flatMap(trainer => trainer.lessons.map(lesson => ({...lesson, trainer_name: trainer.name})));
    const heldLessons = lessons.filter(lesson => heldStates.includes(lesson.state));
    const summary = data === undefined ? null : {
        trainerCount: data.trainers.length,
        readyCount,
        readyAmount: data.ready_amount,
        confirmedAmount: data.confirmed_amount,
        heldAmount: data.held_amount,
        totalAmount: data.ready_amount + data.confirmed_amount + data.held_amount,
        waitingCount: lessons.filter(lesson => lesson.state === 'PENDING' || lesson.state === 'DISPUTED').length,
        heldCount: lessons.filter(lesson => lesson.state === 'HELD').length,
    };

    // 확인창에 보인 합계와 건수를 같이 보낸다. 그 사이 대상이 바뀌면 서버가 확정하지 않는다
    const confirmClose = () => closeMutation.mutate({month, expected_amount: data.ready_amount, expected_count: readyCount});

    return (
        <>
            <div className="flex flex-wrap items-start justify-between gap-[12px]">
                <div className="min-w-0">
                    <h1 className={`font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] ${primaryTextClassName}`}>
                        {monthLabel} 정산{data !== undefined && ` / ${isClosed ? '마감 완료' : '마감 검토'}`}
                    </h1>
                    {data !== undefined && (
                        <p className={`mt-[4px] break-keep ${bodySmallClassName} ${secondaryTextClassName}`}>
                            {data.started_on.replaceAll('-', '.')} ~ {data.ended_on.replaceAll('-', '.')} · {closeNotice}
                        </p>
                    )}
                </div>
                <div className="flex flex-wrap items-center gap-[8px]">
                    <div className={`relative ${selectGroupClassName}`}>
                        <OwnerSelect id="settlement-month" label="정산 월" isLabelHidden value={month} options={monthOptions} onChange={value => setForm({month: value})} className={`flex h-[40px] min-w-[150px] items-center rounded-[10px] border pr-[38px] pl-[12px] text-left font-semibold ${bodySmallClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`}>
                            <span className="min-w-0 truncate">{monthOptions.find(option => option.value === month)?.label ?? month}</span>
                        </OwnerSelect>
                        <ThemeImg className={`pointer-events-none absolute top-1/2 right-[10px] size-[18px] -translate-y-1/2 ${selectChevronClassName}`} src="/images/owner-common/icon_select.svg" darkSrc="/images/owner-common/icon_select_dark.svg" width={18} height={18} alt=""/>
                    </div>
                    <Link href="/owner/settings/settlement" className={settingsCardButtonClassName}>정산 조건 설정</Link>
                    <button type="button" onClick={() => setIsCloseOpen(true)} disabled={isCloseDisabled} className={closeButtonClassName}>
                        {isClosed ? '추가 확정 범위 확인' : '마감 범위 확인'}
                    </button>
                </div>
            </div>

            {query.isLoading && <Skeleton className="mt-[20px] h-[260px] w-full rounded-[18px]"/>}

            {data !== undefined && (
                <>
                    <dl className="mt-[18px] grid gap-[12px] sm:grid-cols-2 xl:grid-cols-4">
                        {[
                            ['세전 정산액', summary.totalAmount, `트레이너 ${summary.trainerCount}명`, true],
                            ['마감 대상', data.ready_amount, `수업 ${readyCount}건`, false],
                            ['확정', data.confirmed_amount, `수업 ${data.trainers.reduce((sum, trainer) => sum + trainer.confirmed_count, 0)}건`, false],
                            ['보류·확인 대기', data.held_amount, `수업 ${heldLessons.length}건`, false],
                        ].map(([label, amount, caption, isEmphasized]) => (
                            <div key={label} className={`p-[18px] ${cardClassName}`}>
                                <dt className={`font-bold ${bodySmallClassName} ${secondaryTextClassName}`}>{label}</dt>
                                <dd className={`mt-[6px] font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${isEmphasized ? brandTextClassName : primaryTextClassName}`}>{won(amount)}</dd>
                                <dd className={`mt-[2px] ${captionClassName} ${secondaryTextClassName}`}>{caption}</dd>
                            </div>
                        ))}
                    </dl>

                    <div role="tablist" aria-label="정산 보기" className="mt-[20px] flex flex-wrap gap-[8px]">
                        {tabs.map(item => {
                            const isSelected = item.key === tab;
                            return (
                                <button
                                    key={item.key}
                                    type="button"
                                    role="tab"
                                    aria-selected={isSelected}
                                    onClick={() => setTab(item.key)}
                                    className={`flex h-[34px] cursor-pointer items-center rounded-full border px-[16px] font-semibold ${bodySmallClassName} ${isSelected ? 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]' : `${borderColorClassName} ${surfaceClassName} ${secondaryTextClassName}`}`}
                                >
                                    {item.key === 'held' ? `${item.label} ${heldLessons.length}` : item.label}
                                </button>
                            );
                        })}
                    </div>

                    {data.trainers.length === 0 && <EmptyNotice className="mt-[16px]">{monthLabel}에 정산할 수업이 없어요</EmptyNotice>}

                    {data.trainers.length > 0 && tab === 'sheet' && (
                        <section aria-label="트레이너별 정산표" className={`mt-[14px] overflow-x-auto ${cardClassName}`}>
                            <div role="table" className="min-w-[860px]">
                                <div role="row" className={`${sheetColumnsClassName} h-[44px]`}>
                                    {['트레이너', '수업', '사전 확인', '세전 정산액', '보류액', '예상 지급액', '마감 범위', '상세'].map(label => <span key={label} role="columnheader" className={tableHeaderLabelClassName}>{label}</span>)}
                                </div>
                                {data.trainers.map(trainer => (
                                    <TrainerSettlement key={trainer.trainer_id} trainer={trainer} onHold={setHoldLesson} onRelease={releaseMutation.mutate} isReleasing={releaseMutation.isPending}/>
                                ))}
                            </div>
                            <p className={`px-[24px] py-[14px] break-keep ${bodySmallClassName} ${secondaryTextClassName}`}>
                                보류 중인 수업을 제외한 나머지 금액은 마감할 수 있어요. 회원 확인 대기, 회원 이의 수업은 확인이 끝나면 마감 대상이 돼요.
                            </p>
                        </section>
                    )}

                    {data.trainers.length > 0 && tab !== 'sheet' && (
                        <LessonLedger
                            lessons={tab === 'held' ? heldLessons : lessons}
                            emptyText={tab === 'held' ? `${monthLabel}에 보류한 수업이 없어요` : `${monthLabel}에 정산할 수업이 없어요`}
                            onHold={setHoldLesson}
                            onRelease={releaseMutation.mutate}
                            isReleasing={releaseMutation.isPending}
                        />
                    )}
                </>
            )}

            <SettlementCloseModal isOpen={isCloseOpen && summary !== null} monthLabel={monthLabel} isClosed={isClosed} summary={summary} isPending={closeMutation.isPending} onConfirm={confirmClose} onClose={() => setIsCloseOpen(false)}/>
            <SettlementHoldModal lesson={holdLesson} isPending={holdMutation.isPending} onHold={(reason, onSuccess) => holdMutation.mutate({lessonId: holdLesson.id, reason}, {onSuccess})} onClose={() => setHoldLesson(null)}/>
        </>
    );
}

const closeButtonClassName = `flex h-[40px] cursor-pointer items-center rounded-[10px] bg-[var(--prot-color-brand-primary)] px-[16px] font-bold whitespace-nowrap text-[color:var(--prot-color-surface-default)] disabled:cursor-default disabled:opacity-40 dark:bg-[var(--prot-dark-brand-primary)] ${bodySmallClassName}`;

// 트레이너 한 줄. 수업 보기를 누르면 그 트레이너의 수업이 아래에 펼쳐진다 (시안의 상세 버튼 자리)
function TrainerSettlement({trainer, onHold, onRelease, isReleasing}) {
    const [isOpen, setIsOpen] = useState(false);
    const lessonCount = trainer.ready_count + trainer.confirmed_count + trainer.held_count;
    const disputedCount = trainer.lessons.filter(lesson => lesson.state === 'DISPUTED').length;
    const pendingCount = trainer.lessons.filter(lesson => lesson.state === 'PENDING').length;
    const confirmation = disputedCount > 0 ? `이의 ${disputedCount}건` : pendingCount > 0 ? `확인 대기 ${pendingCount}건` : '확인';
    const scope = trainer.held_count > 0 ? [trainer.ready_count + trainer.confirmed_count > 0 ? '일부 보류' : '전부 보류', true] : trainer.ready_count > 0 ? ['마감 포함', false] : ['확정', false];

    return (
        <div role="rowgroup" className={`border-t ${borderColorClassName}`}>
            <div role="row" className={`${sheetColumnsClassName} min-h-[60px] py-[10px] ${bodySmallClassName}`}>
                <span role="cell" className="min-w-0">
                    <span className={`block truncate font-extrabold ${primaryTextClassName}`}>{trainer.name}</span>
                    <span className={`block truncate ${captionClassName} ${trainer.pay_rate === null ? brandTextClassName : secondaryTextClassName}`}>
                        {employmentTypeLabels[trainer.employment_type] ?? '고용 형태 미설정'} · {trainer.pay_rate === null ? '지급률 미설정 (100%로 계산)' : `지급률 ${trainer.pay_rate}%`}
                    </span>
                </span>
                <span role="cell" className={primaryTextClassName}>{lessonCount}회</span>
                <span role="cell" className={`${disputedCount > 0 || pendingCount > 0 ? brandTextClassName : primaryTextClassName}`}>{confirmation}</span>
                <span role="cell" className={`font-semibold ${primaryTextClassName}`}>{won(trainer.ready_amount + trainer.confirmed_amount + trainer.held_amount)}</span>
                <span role="cell" className={`font-semibold ${primaryTextClassName}`}>{won(trainer.held_amount)}</span>
                <span role="cell" className={`font-extrabold ${primaryTextClassName}`}>{won(trainer.ready_amount + trainer.confirmed_amount)}</span>
                <span role="cell">
                    <span className={`${pillClassName} ${captionClassName} ${scope[1] ? `bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]` : `bg-[rgba(15,23,42,0.06)] dark:bg-[rgba(255,255,255,0.08)] ${secondaryTextClassName}`}`}>{scope[0]}</span>
                </span>
                <span role="cell">
                    <button type="button" aria-expanded={isOpen} onClick={() => setIsOpen(open => !open)} className={`flex h-[32px] cursor-pointer items-center rounded-[8px] border px-[12px] font-semibold whitespace-nowrap ${captionClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`}>
                        {isOpen ? '접기' : '수업 보기'}
                    </button>
                </span>
            </div>

            {isOpen && (
                <LessonRows lessons={trainer.lessons.map(lesson => ({...lesson, trainer_name: trainer.name}))} onHold={onHold} onRelease={onRelease} isReleasing={isReleasing}/>
            )}
        </div>
    );
}

// 수업 원장, 보류 내역. 트레이너 상관없이 수업을 한 표로 본다
function LessonLedger({lessons, emptyText, onHold, onRelease, isReleasing}) {
    return (
        <section aria-label="수업 목록" className={`mt-[14px] overflow-x-auto ${cardClassName}`}>
            {lessons.length === 0 ? <EmptyNotice className="m-[16px]">{emptyText}</EmptyNotice> : <LessonRows lessons={lessons} onHold={onHold} onRelease={onRelease} isReleasing={isReleasing} hasHeader/>}
        </section>
    );
}

function LessonRows({lessons, onHold, onRelease, isReleasing, hasHeader = false}) {
    const rowClassName = `${ledgerColumnsClassName} min-h-[48px] py-[8px] ${bodySmallClassName}`;

    return (
        <div role="table" aria-label="수업" className={`min-w-[860px] ${hasHeader ? '' : `border-t ${borderColorClassName} bg-[rgba(15,23,42,0.02)] dark:bg-[rgba(255,255,255,0.02)]`}`}>
            <div role="row" className={`${ledgerColumnsClassName} h-[40px]`}>
                {['수업 시간', '트레이너', '회원', '구분', '상태', '수업료', '비고'].map(label => <span key={label} role="columnheader" className={tableHeaderLabelClassName}>{label}</span>)}
            </div>
            {lessons.map(lesson => (
                <div key={lesson.id} role="row" className={`${rowClassName} border-t ${borderColorClassName}`}>
                    <span role="cell" className={`truncate ${primaryTextClassName}`}>{formatDateTime(lesson.started_at, '.').slice(5)}</span>
                    <span role="cell" className={`truncate ${primaryTextClassName}`}>{lesson.trainer_name}</span>
                    <span role="cell" className={`truncate font-bold ${primaryTextClassName}`}>{lesson.member_name}</span>
                    <span role="cell" className={`truncate ${secondaryTextClassName}`}>{lessonTypeLabels[lesson.type]}</span>
                    <span role="cell" className={`truncate font-semibold ${lesson.state === 'CONFIRMED' || lesson.state === 'READY' ? primaryTextClassName : brandTextClassName}`}>{lessonStateLabels[lesson.state]}</span>
                    <span role="cell" className={`truncate font-semibold ${primaryTextClassName}`}>{won(lesson.fee)}</span>
                    <span role="cell" className="flex min-w-0 items-center gap-[8px]">
                        {lesson.is_changed && <span className={`truncate ${brandTextClassName}`}>마감 뒤 수업이 바뀜</span>}
                        {lesson.hold_reason !== null && <span title={lesson.hold_reason} className={`min-w-0 truncate ${secondaryTextClassName}`}>{lesson.hold_reason}</span>}
                        {lesson.state !== 'CONFIRMED' && (
                            <button type="button" disabled={isReleasing} onClick={() => (lesson.state === 'HELD' ? onRelease(lesson.id) : onHold(lesson))} className={`ml-auto flex-none cursor-pointer rounded-[8px] border px-[10px] py-[4px] font-semibold disabled:cursor-default ${captionClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`}>
                                {lesson.state === 'HELD' ? '보류 해제' : '보류'}
                            </button>
                        )}
                    </span>
                </div>
            ))}
        </div>
    );
}
