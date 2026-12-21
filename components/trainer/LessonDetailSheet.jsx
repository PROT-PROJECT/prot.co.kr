'use client';

import {useState} from "react";
import Link from "next/link";
import LessonStartConfirmModal from "@/components/trainer/LessonStartConfirmModal";
import MessageIconButton from "@/components/trainer/MessageIconButton";
import TitledBottomSheet from "@/components/trainer/TitledBottomSheet";
import {
    bodySmallClassName,
    primaryTextClassName,
    recordPrimaryButtonClassName,
    recordSecondaryButtonClassName,
    secondaryTextClassName,
} from "@/components/trainer/LessonRecordParts";
import useOpenTrainerConversation from "@/hooks/useOpenTrainerConversation";
import {FormatLessonStatus, LessonStatus} from "@/enums/statuses";
import {FormatLessonRecordStatus, LessonRecordStatus} from "@/enums/types";
import {LESSON_RECORDS_PATH} from "@/lib/util/constants";
import {formatBookingTimeRange, formatMonthDayWeekday, isToday} from "@/lib/util/utils";

const getStatusLabel = (lesson) => (lesson.is_start_missed === 1 ? FormatLessonRecordStatus[LessonRecordStatus.UNCONFIRMED] : FormatLessonStatus[lesson.status]);

const getPrimaryAction = (lesson) => {
    if (lesson.status === LessonStatus.IN_PROGRESS) return {label: '수업 계속', href: `/trainer/lessons/${lesson.id}`};
    if (lesson.status === LessonStatus.COMPLETED) return {label: '수업일지 보기', href: `/trainer/lessons/${lesson.id}/journal`};
    if (lesson.is_start_missed === 1) return {label: '지난 수업 기록', href: LESSON_RECORDS_PATH};
    if (isToday(lesson.scheduled_started_at)) return {label: '수업 시작', href: null};

    return null;
};

export default function LessonDetailSheet({isOpen, onClose, lesson}) {
    const openConversation = useOpenTrainerConversation();
    const [isStartOpen, setIsStartOpen] = useState(false);

    if (lesson === null) {
        return <TitledBottomSheet isOpen={isOpen} onClose={onClose} title="수업 상세"/>;
    }

    const details = [
        {key: 'date', label: '날짜', value: formatMonthDayWeekday(lesson.scheduled_started_at)},
        {key: 'time', label: '시간', value: formatBookingTimeRange(lesson)},
        {key: 'status', label: '상태', value: getStatusLabel(lesson)},
    ];
    const primaryAction = getPrimaryAction(lesson);
    const isConversationOpening = openConversation.isPending || openConversation.isSuccess;
    const userHref = `/trainer/users/${lesson.center_user_id}`;

    return (
        <>
            <TitledBottomSheet isOpen={isOpen} onClose={onClose} title="수업 상세">
                <div className="px-[22px] pt-[19px]">
                    <div className="rounded-[18.452px] bg-[var(--prot-color-surface-canvas)] p-[16px] dark:bg-[var(--prot-dark-background-secondary)]">
                        <p className={`font-extrabold wrap-anywhere text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>{`${lesson.center_user.name} 회원`}</p>
                        <p className={`mt-[2px] font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{`${lesson.round}회차 PT`}</p>
                    </div>

                    <dl className="mt-[19px] grid grid-cols-2 gap-x-[12px] gap-y-[12.71px] pl-[2px]">
                        {details.map(detail => (
                            <div key={detail.key} className="min-w-0">
                                <dt className={`font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{detail.label}</dt>
                                <dd className={`mt-[0.28px] font-extrabold ${bodySmallClassName} ${primaryTextClassName}`}>{detail.value}</dd>
                            </div>
                        ))}
                    </dl>

                    {lesson.is_start_missed === 1 && (
                        <p className={`mt-[16px] pl-[2px] font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>예약 시간이 지났어요. 실제로 진행했다면 일지를 작성해주세요.</p>
                    )}
                </div>

                <div className="flex gap-[8px] px-[22px] pt-[24px] pb-[22px]">
                    <MessageIconButton onClick={() => openConversation.mutate(lesson.center_user_id)} disabled={isConversationOpening}/>
                    {primaryAction === null ? (
                        <Link href={userHref} className={recordPrimaryButtonClassName}>회원 정보</Link>
                    ) : (
                        <>
                            <Link href={userHref} className={`w-[110px] ${recordSecondaryButtonClassName}`}>회원 정보</Link>
                            {primaryAction.href === null ? (
                                <button type="button" aria-haspopup="dialog" aria-expanded={isStartOpen} onClick={() => setIsStartOpen(true)} className={recordPrimaryButtonClassName}>{primaryAction.label}</button>
                            ) : (
                                <Link href={primaryAction.href} className={recordPrimaryButtonClassName}>{primaryAction.label}</Link>
                            )}
                        </>
                    )}
                </div>
            </TitledBottomSheet>

            <LessonStartConfirmModal isOpen={isStartOpen} onClose={() => setIsStartOpen(false)} lesson={lesson} userName={lesson.center_user.name} centerUserId={lesson.center_user_id}/>
        </>
    );
}
