'use client';

import Link from "next/link";
import {useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import ConfirmModal from "@/components/app/ConfirmModal";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import ThemeImg from "@/components/ThemeImg";
import OwnerSelect, {selectChevronClassName, selectGroupClassName} from "@/components/owner/OwnerSelect";
import SettlementHoldModal from "@/components/owner/SettlementHoldModal";
import useQueryForm from "@/hooks/useQueryForm";
import ownerSettlementsApi from "@/lib/api/owner/ownerSettlementsApi";
import {formatDate, formatDateTime, formatWon} from "@/lib/util/utils";
import {
    bodySmallClassName,
    borderColorClassName,
    brandTextClassName,
    cardClassName,
    primaryTextClassName,
    secondaryTextClassName,
    settingsCardButtonClassName,
    surfaceClassName,
    tableHeaderLabelClassName,
} from "@/components/owner/ownerClassNames";

// 월 정산. 시안이 없어 기존 대표 웹 부품으로 만든 예비 화면이다
// 수업료는 회당 단가 x 지급률이고 트레이너별 월 합계에서 한 번만 반올림한다 (서버가 계산한 값을 그대로 보인다)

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

const columnsClassName = 'grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.6fr)] items-center gap-[10px] px-[18px]';

export default function SettlementBoard() {
    const {form, setForm} = useQueryForm({month: ''});
    const monthOptions = getMonthOptions();
    const month = form.month || monthOptions[0].value;
    const queryClient = useQueryClient();
    const [isCloseModalOpen, setIsCloseModalOpen] = useState(false);
    const [holdLesson, setHoldLesson] = useState(null);

    const query = useQuery({
        queryKey: ['owner', 'settlements', month],
        queryFn: () => ownerSettlementsApi.index({month}).then(response => response.data.data),
    });
    const refresh = () => queryClient.invalidateQueries({queryKey: ['owner', 'settlements']});

    // 실패 문구는 axiosInstance 가 알림으로 띄운다. 다른 곳에서 먼저 바꾼 경우가 있어 실패해도 다시 받는다
    const closeMutation = useMutation({
        // 화면에서 본 합계와 건수를 같이 보낸다. 그 사이 대상이 바뀌면 서버가 확정하지 않는다
        mutationFn: expected => ownerSettlementsApi.close({month, ...expected}),
        onSettled: () => {
            setIsCloseModalOpen(false);
            return refresh();
        },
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

    return (
        <>
            <div className="flex flex-wrap items-center justify-between gap-[12px]">
                <h1 className={`font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] ${primaryTextClassName}`}>월 정산</h1>
                <div className="flex flex-wrap items-center gap-[8px]">
                    <div className={`relative ${selectGroupClassName}`}>
                        <OwnerSelect id="settlement-month" label="정산 월" isLabelHidden value={month} options={monthOptions} onChange={value => setForm({month: value})} className={`flex h-[40px] min-w-[150px] items-center rounded-[10px] border pr-[38px] pl-[12px] text-left font-semibold ${bodySmallClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`}>
                            <span className="min-w-0 truncate">{monthOptions.find(option => option.value === month)?.label ?? month}</span>
                        </OwnerSelect>
                        <ThemeImg className={`pointer-events-none absolute top-1/2 right-[10px] size-[18px] -translate-y-1/2 ${selectChevronClassName}`} src="/images/owner-common/icon_select.svg" darkSrc="/images/owner-common/icon_select_dark.svg" width={18} height={18} alt=""/>
                    </div>
                    <Link href="/owner/settings/settlement" className={settingsCardButtonClassName}>정산 설정</Link>
                    <button type="button" onClick={() => setIsCloseModalOpen(true)} disabled={data === undefined || !data.is_ended || hasMissingRate || readyCount === 0 || closeMutation.isPending} className={`flex h-[40px] cursor-pointer items-center rounded-[10px] bg-[var(--prot-color-brand-primary)] px-[16px] font-bold whitespace-nowrap text-[color:var(--prot-color-surface-default)] disabled:cursor-default disabled:opacity-40 dark:bg-[var(--prot-dark-brand-primary)] ${bodySmallClassName}`}>
                        {isClosed ? '추가 확정' : `${monthLabel} 정산 마감`}
                    </button>
                </div>
            </div>

            {query.isLoading && <Skeleton className="mt-[20px] h-[260px] w-full rounded-[18px]"/>}

            {data !== undefined && (
                <>
                    <p className={`mt-[12px] break-keep ${bodySmallClassName} ${secondaryTextClassName}`}>
                        {data.started_on.replaceAll('-', '.')} ~ {data.ended_on.replaceAll('-', '.')} · {closeNotice}
                    </p>
                    <dl className="mt-[14px] grid gap-[12px] sm:grid-cols-3">
                        {[['마감 대상', data.ready_amount], ['확정', data.confirmed_amount], ['보류·확인 대기', data.held_amount]].map(([label, amount]) => (
                            <div key={label} className={`p-[18px] ${cardClassName}`}>
                                <dt className={`font-bold ${bodySmallClassName} ${secondaryTextClassName}`}>{label}</dt>
                                <dd className={`mt-[6px] font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>{formatWon(amount)}</dd>
                            </div>
                        ))}
                    </dl>

                    {data.trainers.length === 0 && <EmptyNotice className="mt-[20px]">{monthLabel}에 정산할 수업이 없어요</EmptyNotice>}

                    {data.trainers.map(trainer => (
                        <TrainerSettlement key={trainer.trainer_id} trainer={trainer} onHold={setHoldLesson} onRelease={releaseMutation.mutate} isReleasing={releaseMutation.isPending}/>
                    ))}
                </>
            )}

            <ConfirmModal
                isOpen={isCloseModalOpen}
                onClose={() => setIsCloseModalOpen(false)}
                title={isClosed ? `${monthLabel} 정산을 추가로 확정할까요?` : `${monthLabel} 정산을 마감할까요?`}
                description={`수업 ${readyCount}건, ${formatWon(data?.ready_amount ?? 0)}을 확정해요. 확정한 금액은 바꿀 수 없어요. 돈은 보내지 않아요.`}
                confirmLabel={isClosed ? '추가 확정' : '마감하기'}
                onConfirm={() => closeMutation.mutate({expected_amount: data.ready_amount, expected_count: readyCount})}
                isConfirmDisabled={closeMutation.isPending}
                cancelLabel="취소"
                onCancel={() => setIsCloseModalOpen(false)}
            />
            <SettlementHoldModal lesson={holdLesson} isPending={holdMutation.isPending} onHold={(reason, onSuccess) => holdMutation.mutate({lessonId: holdLesson.id, reason}, {onSuccess})} onClose={() => setHoldLesson(null)}/>
        </>
    );
}

function TrainerSettlement({trainer, onHold, onRelease, isReleasing}) {
    const [isOpen, setIsOpen] = useState(false);
    const amounts = [['마감 대상', trainer.ready_count, trainer.ready_amount], ['확정', trainer.confirmed_count, trainer.confirmed_amount], ['보류·대기', trainer.held_count, trainer.held_amount]];
    const rowClassName = `${columnsClassName} min-h-[48px] border-t py-[8px] ${borderColorClassName} ${bodySmallClassName}`;

    return (
        <section aria-label={`${trainer.name} 정산`} className={`mt-[14px] overflow-hidden ${cardClassName}`}>
            <div className="flex flex-wrap items-center gap-x-[24px] gap-y-[10px] p-[18px]">
                <div className="min-w-[140px] flex-1">
                    <h2 className={`font-extrabold ${bodySmallClassName} ${primaryTextClassName}`}>{trainer.name}</h2>
                    <p className={`mt-[2px] ${bodySmallClassName} ${trainer.pay_rate === null ? brandTextClassName : secondaryTextClassName}`}>
                        {employmentTypeLabels[trainer.employment_type] ?? '고용 형태 미설정'} · {trainer.pay_rate === null ? '지급률 미설정 (100%로 계산)' : `지급률 ${trainer.pay_rate}%`}
                    </p>
                </div>
                {amounts.map(([label, count, amount]) => (
                    <div key={label} className="min-w-[120px]">
                        <p className={`${bodySmallClassName} ${secondaryTextClassName}`}>{label} {count}건</p>
                        <p className={`font-extrabold ${bodySmallClassName} ${primaryTextClassName}`}>{formatWon(amount)}</p>
                    </div>
                ))}
                <button type="button" aria-expanded={isOpen} onClick={() => setIsOpen(open => !open)} className={settingsCardButtonClassName}>{isOpen ? '수업 접기' : '수업 보기'}</button>
            </div>

            {isOpen && (
                <div role="table" aria-label={`${trainer.name} 수업`}>
                    <div role="row" className={`${columnsClassName} h-[37px] border-t ${borderColorClassName}`}>
                        {['수업 시간', '회원', '구분', '상태', '수업료', '비고'].map(label => <span key={label} role="columnheader" className={tableHeaderLabelClassName}>{label}</span>)}
                    </div>
                    {trainer.lessons.map(lesson => (
                        <div key={lesson.id} role="row" className={rowClassName}>
                            <span role="cell" className={`truncate ${primaryTextClassName}`}>{formatDateTime(lesson.started_at, '.').slice(5)}</span>
                            <span role="cell" className={`truncate font-bold ${primaryTextClassName}`}>{lesson.member_name}</span>
                            <span role="cell" className={`truncate ${secondaryTextClassName}`}>{lessonTypeLabels[lesson.type]}</span>
                            <span role="cell" className={`truncate font-semibold ${lesson.state === 'CONFIRMED' || lesson.state === 'READY' ? primaryTextClassName : brandTextClassName}`}>{lessonStateLabels[lesson.state]}</span>
                            <span role="cell" className={`truncate font-semibold ${primaryTextClassName}`}>{formatWon(lesson.fee)}</span>
                            <span role="cell" className="flex min-w-0 items-center gap-[8px]">
                                {lesson.is_changed && <span className={`truncate ${brandTextClassName}`}>마감 뒤 복구·취소됨</span>}
                                {lesson.hold_reason !== null && <span title={lesson.hold_reason} className={`min-w-0 truncate ${secondaryTextClassName}`}>{lesson.hold_reason}</span>}
                                {lesson.state !== 'CONFIRMED' && (
                                    <button type="button" disabled={isReleasing} onClick={() => (lesson.state === 'HELD' ? onRelease(lesson.id) : onHold(lesson))} className={`ml-auto flex-none cursor-pointer rounded-[8px] border px-[10px] py-[4px] font-semibold disabled:cursor-default ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`}>
                                        {lesson.state === 'HELD' ? '보류 해제' : '보류'}
                                    </button>
                                )}
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}
