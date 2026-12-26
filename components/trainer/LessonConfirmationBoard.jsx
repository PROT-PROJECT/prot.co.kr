'use client';

import {useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import EmptyNotice from "@/components/app/EmptyNotice";
import TitledBottomSheet from "@/components/trainer/TitledBottomSheet";
import {
    bodySmallClassName,
    primaryTextClassName,
    recordDisabledButtonClassName,
    recordPrimaryButtonClassName,
    recordSecondaryButtonClassName,
    secondaryTextClassName,
} from "@/components/trainer/LessonRecordParts";
import trainerLessonConfirmationsApi from "@/lib/api/trainer/trainerLessonConfirmationsApi";
import {formatBookingTimeRange, formatMonthDayWeekday} from "@/lib/util/utils";

// 수업 확인 현황 (Figma 수업 확인 현황). 마감 뒤 취소, 노쇼로 차감한 수업은 사유를 남기고 회차를 복구한다

const confirmStatusLabels = {PENDING: '확인 대기', CONFIRMED: '회원 확인', DISPUTED: '정산 보류', AUTO_CONFIRMED: '자동 완료'};

const getStatusLabel = lesson => {
    if (lesson.restored_at !== null) return '회차 복구';
    if (lesson.is_late_canceled === 1) return lesson.is_no_show === 1 ? '노쇼' : '마감 뒤 취소';

    return confirmStatusLabels[lesson.member_confirm_status];
};

export default function LessonConfirmationBoard() {
    const queryClient = useQueryClient();
    const [lesson, setLesson] = useState(null);
    const [isOpen, setIsOpen] = useState(false);
    const [reason, setReason] = useState('');
    const {data: lessons} = useQuery({
        queryKey: ['trainer', 'lesson-confirmations'],
        queryFn: () => trainerLessonConfirmationsApi.index().then(response => response.data.data),
    });
    const restoreMutation = useMutation({
        mutationFn: () => trainerLessonConfirmationsApi.restore(lesson.id, {reason: reason.trim()}),
        onSuccess: async () => {
            await queryClient.invalidateQueries({queryKey: ['trainer']});
            setIsOpen(false);
        },
    });
    const openRestore = nextLesson => {
        setLesson(nextLesson);
        setReason('');
        setIsOpen(true);
    };

    return (
        <>
            {lessons !== undefined && lessons.length === 0 && <EmptyNotice className="mx-[19px] mt-[24px]">확인할 수업이 없어요</EmptyNotice>}
            <ul className="mt-[16px] flex flex-col gap-[8px] px-[19px]">
                {(lessons ?? []).map(item => (
                    <li key={item.id} className="rounded-[18px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] p-[16px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
                        <div className="flex items-start justify-between gap-[12px]">
                            <p className={`min-w-0 font-bold wrap-anywhere ${bodySmallClassName} ${primaryTextClassName}`}>{`${item.center_user.name} 회원`}</p>
                            <span className={`flex-none font-semibold ${bodySmallClassName} ${secondaryTextClassName}`}>{getStatusLabel(item)}</span>
                        </div>
                        <p className={`mt-[2px] ${bodySmallClassName} ${secondaryTextClassName}`}>{`${formatMonthDayWeekday(item.scheduled_started_at)} ${formatBookingTimeRange(item)}`}</p>
                        {item.restore_reason !== null && <p className={`mt-[4px] wrap-anywhere ${bodySmallClassName} ${secondaryTextClassName}`}>{`복구 사유: ${item.restore_reason}`}</p>}
                        {item.is_restorable === 1 && (
                            <button type="button" onClick={() => openRestore(item)} className={`mt-[10px] !h-[40px] w-full ${recordSecondaryButtonClassName}`}>회차 복구</button>
                        )}
                    </li>
                ))}
            </ul>

            <TitledBottomSheet isOpen={isOpen} onClose={() => setIsOpen(false)} title="회차 복구" description={lesson === null ? '' : `${lesson.center_user.name} 회원의 PT 1회를 돌려드려요. 수업마다 한 번만 할 수 있어요.`}>
                <div className="px-[22px] pt-[19px]">
                    <label htmlFor="restore-reason" className={`font-semibold ${bodySmallClassName} ${primaryTextClassName}`}>복구 사유 (대표에게 보여요)</label>
                    <textarea id="restore-reason" value={reason} maxLength={200} rows={3} onChange={event => setReason(event.target.value)} className={`mt-[8px] w-full rounded-[12px] border border-[var(--prot-color-border-default)] bg-transparent p-[12px] outline-none dark:border-[var(--prot-dark-border-default)] ${bodySmallClassName} ${primaryTextClassName}`}/>
                </div>
                <div className="flex px-[22px] pt-[16px] pb-[22px]">
                    <button type="button" onClick={() => restoreMutation.mutate()} disabled={reason.trim() === '' || restoreMutation.isPending} className={reason.trim() === '' ? recordDisabledButtonClassName : recordPrimaryButtonClassName}>1회 복구</button>
                </div>
            </TitledBottomSheet>
        </>
    );
}
