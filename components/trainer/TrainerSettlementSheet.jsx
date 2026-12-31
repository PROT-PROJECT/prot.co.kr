'use client';

import {useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import TitledBottomSheet from "@/components/trainer/TitledBottomSheet";
import {
    recordCardClassName,
    recordDisabledButtonClassName,
    recordPrimaryButtonClassName,
    recordSecondaryButtonClassName,
} from "@/components/trainer/LessonRecordParts";
import {
    bodySmallClassName,
    brandTextClassName,
    cardClassName,
    primaryTextClassName,
    secondaryTextClassName,
    textareaBorderClassName,
    textareaFieldClassName,
} from "@/components/trainer/trainerClassNames";
import trainerSettlementApi from "@/lib/api/trainer/trainerSettlementApi";
import {formatMonthDay, formatTime} from "@/lib/util/utils";

// 지난달 정산표. 확인하지 않아도 센터는 마감할 수 있고, 이의를 낸 수업만 보류된다
const typeLabels = {LESSON: '정상 수강', NO_SHOW: '노쇼', LATE_CANCEL: '기한 후 취소'};

const won = amount => `${amount.toLocaleString()}원`;

const isPayable = lesson => lesson.state === 'READY' || lesson.state === 'CONFIRMED';

// 수강 확인 대기, 회원 이의 수업은 아직 차감하기 전이다. 대표 보류도 그 상태였을 수 있어 차감을 말하지 않는다 (트레이너 이의는 차감한 수업에만 낸다)
const isDeducted = lesson => isPayable(lesson) || lesson.held_by === 'TRAINER';

const getTypeLabel = lesson => (lesson.type === 'LESSON' && !isDeducted(lesson) ? '수업' : typeLabels[lesson.type]);

const rate = lesson => `${won(lesson.unit_price)} × ${lesson.pay_rate === null ? '지급률 미설정' : `${lesson.pay_rate}%`}`;

const basis = lesson => (isDeducted(lesson) ? `${rate(lesson)} · 1회 차감` : rate(lesson));

const excludedReason = lesson => {
    if (lesson.state === 'PENDING') return '수강 확인 대기 · 회원이 확인하거나 자동 확인되면 반영돼요';
    if (lesson.state === 'DISPUTED') return '회원 이의 · 확인될 때까지 이 수업료만 보류해요';
    return `${lesson.held_by === 'TRAINER' ? '내 이의제기' : '센터 보류'} · ${lesson.hold_reason}`;
};

const queryKey = ['trainer', 'settlement', 'sheet'];

export default function TrainerSettlementSheet() {
    const queryClient = useQueryClient();
    const [selectedId, setSelectedId] = useState(null);
    const [isObjectionOpen, setIsObjectionOpen] = useState(false);
    // 시트를 딤, 뒤로가기로 닫아도 수업별로 쓰던 사유는 남긴다. 취소나 전송 성공 때 지운다
    const [drafts, setDrafts] = useState({});
    const reason = drafts[selectedId] ?? '';
    const setReason = (lessonId, value) => setDrafts(previous => ({...previous, [lessonId]: value}));

    const {data, isLoading} = useQuery({
        queryKey,
        queryFn: () => trainerSettlementApi.sheet().then(response => response.data.data),
    });

    // 실패 문구는 axiosInstance 가 알림으로 띄운다. 그사이 바뀐 경우가 있어 실패해도 다시 받는다
    // 다시 받기가 끝날 때까지 전송 버튼이 잠기게 Promise 를 돌려준다
    const refresh = () => queryClient.invalidateQueries({queryKey: ['trainer', 'settlement']});
    const confirmMutation = useMutation({
        mutationFn: values => trainerSettlementApi.confirmSheet(values),
        onSettled: refresh,
    });
    const objectionMutation = useMutation({
        mutationFn: ({lessonId, reason}) => trainerSettlementApi.objectLesson(lessonId, {reason}),
        onSuccess: (_, {lessonId}) => {
            setReason(lessonId, '');
            setIsObjectionOpen(false);
            setSelectedId(null);
        },
        onSettled: refresh,
    });

    if (isLoading) return <Skeleton className="mt-[24px] h-[260px] w-full rounded-[18px]"/>;
    if (!data) return null;

    const monthLabel = `${Number(data.month.slice(5))}월`;
    if (data.lessons.length === 0) return <EmptyNotice className="mt-[24px]">{monthLabel}에 정산할 수업이 없어요</EmptyNotice>;

    const isClosed = data.lessons.every(lesson => lesson.state === 'CONFIRMED');
    const excludedCount = data.lessons.filter(lesson => !isPayable(lesson)).length;
    // 아직 확정하지 않은 마감 대상 수업만 이의를 낼 수 있다
    const selected = data.lessons.find(lesson => lesson.id === selectedId && lesson.state === 'READY') ?? null;
    const canObject = data.lessons.some(lesson => lesson.state === 'READY');

    return (
        <>
            <h2 className={`mt-[24px] font-extrabold break-keep text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>
                {monthLabel} {isClosed ? '확정' : '예상'} 지급액 {won(data.payable_amount)}
            </h2>
            <p className={`mt-[6px] break-keep ${bodySmallClassName} ${secondaryTextClassName}`}>
                수업 {data.lessons.length}건{excludedCount > 0 && ` · 보류 ${excludedCount}건은 뺀 금액이에요`}
            </p>

            <ul className="mt-[16px] flex flex-col gap-[8px]">
                {data.lessons.map(lesson => (
                    <li key={lesson.id}>
                        <button
                            type="button"
                            disabled={lesson.state !== 'READY'}
                            aria-pressed={selected?.id === lesson.id}
                            onClick={() => setSelectedId(selected?.id === lesson.id ? null : lesson.id)}
                            className={`block w-full cursor-pointer p-[16px] text-left disabled:cursor-default ${cardClassName} ${selected?.id === lesson.id ? '!border-[var(--prot-color-brand-primary)]' : ''}`}
                        >
                            <span className={`flex items-start justify-between gap-[12px] font-bold ${bodySmallClassName} ${primaryTextClassName}`}>
                                <span className="min-w-0 wrap-anywhere">{lesson.member_name} · {getTypeLabel(lesson)}</span>
                                <span className={`flex-none ${isPayable(lesson) ? '' : secondaryTextClassName}`}>{won(lesson.fee)}</span>
                            </span>
                            <span className={`mt-[4px] block ${bodySmallClassName} ${secondaryTextClassName}`}>{formatMonthDay(lesson.started_at)} · {basis(lesson)}</span>
                            {!isPayable(lesson) && <span className={`mt-[4px] block wrap-anywhere ${bodySmallClassName} ${brandTextClassName}`}>{excludedReason(lesson)}</span>}
                        </button>
                    </li>
                ))}
            </ul>

            {!isClosed && (
                <div className="fixed inset-x-0 bottom-0 mx-auto max-w-[var(--app-max-width)] bg-[var(--prot-color-supporting-fcfcfc)] px-[20px] pt-[10px] pb-[calc(20px+env(safe-area-inset-bottom))] dark:bg-[var(--prot-dark-background-main)]">
                    {canObject && selected === null && <p className={`mb-[8px] text-center ${bodySmallClassName} ${secondaryTextClassName}`}>이의가 있는 수업은 눌러서 고른 뒤 이의제기를 눌러 주세요</p>}
                    <div className="flex gap-[8px]">
                        <button type="button" disabled={selected === null} onClick={() => setIsObjectionOpen(true)} className={`${recordSecondaryButtonClassName} w-[120px] disabled:opacity-40`}>이의제기</button>
                        {data.confirmed ? (
                            <button type="button" disabled className={recordDisabledButtonClassName}>확인 완료</button>
                        ) : (
                            <button type="button" disabled={confirmMutation.isPending} onClick={() => confirmMutation.mutate({month: data.month, expected_amount: data.total_amount})} className={recordPrimaryButtonClassName}>확인했어요</button>
                        )}
                    </div>
                </div>
            )}

            <TitledBottomSheet isOpen={isObjectionOpen && selected !== null} onClose={() => setIsObjectionOpen(false)} title="정산 이의제기" description={selected === null ? '' : `${selected.member_name} 회원 · ${formatMonthDay(selected.started_at)} ${formatTime(selected.started_at)}`}>
                {selected !== null && (
                    <div className="flex flex-col gap-[10px] px-[22px] pt-[19px] pb-[22px]">
                        <div className={`flex flex-col gap-[6px] ${recordCardClassName} ${bodySmallClassName}`}>
                            <p className="flex items-center justify-between gap-[12px]">
                                <span className={`font-medium ${secondaryTextClassName}`}>{getTypeLabel(selected)} · 1회 차감</span>
                                <span className={`flex-none font-bold ${primaryTextClassName}`}>{won(selected.fee)}</span>
                            </p>
                            <p className={secondaryTextClassName}>{rate(selected)}</p>
                        </div>
                        <label htmlFor="settlement-objection" className={`mt-[6px] font-bold ${bodySmallClassName} ${primaryTextClassName}`}>이의제기 사유</label>
                        <textarea id="settlement-objection" maxLength={200} value={reason} onChange={event => setReason(selected.id, event.target.value)} className={`${textareaFieldClassName} ${textareaBorderClassName}`}/>
                        <p className={`break-keep ${bodySmallClassName} ${secondaryTextClassName}`}>확인 전까지 이 수업료만 보류돼요. 다른 수업은 마감할 수 있어요.</p>
                        <div className="mt-[6px] flex gap-[8px]">
                            <button type="button" onClick={() => { setReason(selected.id, ''); setIsObjectionOpen(false); }} className={`${recordSecondaryButtonClassName} w-[120px]`}>취소</button>
                            <button type="button" disabled={reason.trim() === '' || objectionMutation.isPending} onClick={() => objectionMutation.mutate({lessonId: selected.id, reason: reason.trim()})} className={`${recordPrimaryButtonClassName} disabled:opacity-40`}>이의제기 보내기</button>
                        </div>
                    </div>
                )}
            </TitledBottomSheet>
        </>
    );
}
