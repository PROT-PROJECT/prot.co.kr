'use client';

import {useState} from "react";
import Link from "next/link";
import {useMutation, useQueryClient} from "@tanstack/react-query";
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
import trainerLessonsApi from "@/lib/api/trainer/trainerLessonsApi";
import {showConfirm} from "@/lib/util/dialog";
import useOpenTrainerConversation from "@/hooks/useOpenTrainerConversation";
import {FormatLessonStatus, LessonStatus} from "@/enums/statuses";
import {FormatLessonRecordStatus, LessonRecordStatus} from "@/enums/types";
import {LESSON_RECORDS_PATH} from "@/lib/util/constants";
import {formatBookingTimeRange, formatMonthDayWeekday, isToday} from "@/lib/util/utils";
import {getJournalAction} from "@/components/trainer/ScheduleRow";

/*
 * 트레이너앱 수업 상세 바텀시트. 일정 시간표의 수업 칸, 홈 오늘의 일정과 전체 일정의 일정 행을 누르면 띄운다 (여닫는 값은 useLessonDetailSheet)
 * Figma 에 이 연결과 시트가 없어 정한 기본안이다 (사용자 지시 12-11). 시간표 칸이 좁아 회원 이름이 잘려 보이고 일정 행은 화살표가 있는데 눌리지 않아서, 회원 이름 전체와 날짜, 시간, 회차, 상태를 보여 주고 그 수업으로 할 일을 잇는다
 * 모양은 같은 일정 흐름의 진행 확인 시트(LessonRecordConfirmSheet)와 예약 요청 상세 시트(BookingRequestSheet)를 따른다 (손잡이, 제목과 X, 회색 회원 카드, 2열 항목, 메시지 아이콘 버튼과 큰 버튼 줄)
 *   손잡이, 제목과 X 는 진행 확인 시트와 같은 TitledBottomSheet, 메시지 버튼은 예약 요청 상세 시트와 같은 MessageIconButton 이다
 * 값은 누른 곳이 받아 둔 수업 그대로다 (시간표 GET /api/trainer/availabilities 의 lessons, 일정 행 GET /api/trainer/lessons). 열 때 API 를 부르지 않는다
 *   상태는 수업 상태 글자이고, 예약 시간이 끝나도록 시작하지 않은 수업(is_start_missed)은 지난 수업 기록과 같은 '진행 확인 필요' 다
 * 버튼
 *   메시지: 그 회원과의 대화를 열고 대화 상세로 간다 (useOpenTrainerConversation, 예약 요청 상세 시트와 같다)
 *   회원 정보: 회원 상세(/trainer/users/{회원 id})
 *   주 버튼은 수업 상태에 따라 홈 다음 수업 카드, 회원 상세 오늘의 PT 카드와 같은 곳으로 간다
 *     오늘 예정 수업은 [수업 시작]으로 수업시작확정 모달(LessonStartConfirmModal)을 이 시트 위에 띄운다. 서버는 오늘 수업만 시작한다
 *     예약 시간이 지난 수업은 [지난 수업 기록]으로 작성할 수업 선택에 간다 (예약 시간이 지났어요 모달과 같은 안내)
 *     진행 중 수업은 [수업 계속]으로 수업 진행 중, 끝낸 수업은 [수업일지 보기]로 수업일지 확인에 간다 (일지를 저장하지 않은 수업은 그 화면이 작성으로 안내한다)
 *     오늘이 아닌 예정 수업은 주 버튼이 없고 [회원 정보]가 주 버튼 모양이다
 * 딤(검정 45%)을 누르거나 끌어내리거나 손잡이, X 로 닫는다
 */

// 예약 시간이 지난 수업은 지난 수업 기록 목록의 행 상태(진행 확인 필요)와 같은 글자다
const getStatusLabel = (lesson) => (lesson.is_start_missed === 1 ? FormatLessonRecordStatus[LessonRecordStatus.UNCONFIRMED] : FormatLessonStatus[lesson.status]);

// 수업 상태별 주 버튼. href 가 없으면 수업시작확정 모달을 띄우는 버튼이다. 오늘이 아닌 예정 수업은 null
const getPrimaryAction = (lesson) => {
    if (lesson.status === LessonStatus.IN_PROGRESS) return {label: '수업 계속', href: `/trainer/lessons/${lesson.id}`};
    if (lesson.status === LessonStatus.COMPLETED) return getJournalAction(lesson);
    if (lesson.is_start_missed === 1) return {label: '지난 수업 기록', href: LESSON_RECORDS_PATH};
    if (isToday(lesson.scheduled_started_at)) return {label: '수업 시작', href: null};

    return null;
};

// isOpen: 열림 여부, onClose: 닫기, lesson: 누른 수업 (LessonResource, center_user 포함. 열기 전에는 null)
export default function LessonDetailSheet({isOpen, onClose, lesson}) {
    const openConversation = useOpenTrainerConversation();
    const [isStartOpen, setIsStartOpen] = useState(false);
    const queryClient = useQueryClient();
    const cancelMutation = useMutation({
        mutationFn: (lessonId) => trainerLessonsApi.cancelDirect(lessonId),
        onSuccess: () => {
            onClose();
            return queryClient.invalidateQueries({queryKey: ['trainer']});
        },
    });

    // 처음 열기 전에는 그릴 수업이 없어 시트 틀만 그려 둔다 (BottomSheet 는 닫혀 있어도 그려 두고 열림 상태로 전환한다)
    if (lesson === null) {
        return <TitledBottomSheet isOpen={isOpen} onClose={onClose} title="수업 상세"/>;
    }

    const details = [
        {key: 'date', label: '날짜', value: formatMonthDayWeekday(lesson.scheduled_started_at)},
        {key: 'time', label: '시간', value: formatBookingTimeRange(lesson)},
        {key: 'status', label: '상태', value: getStatusLabel(lesson)},
    ];
    const primaryAction = getPrimaryAction(lesson);
    // 대화로 넘어가는 동안 메시지 버튼을 다시 누르지 않게 막는다
    const isConversationOpening = openConversation.isPending || openConversation.isSuccess;
    const userHref = `/trainer/users/${lesson.center_user_id}`;
    // 직접 등록한 시작 전 수업만 되돌릴 수 있다
    const isCancelable = lesson.is_direct === 1 && lesson.status === LessonStatus.SCHEDULED && new Date(lesson.scheduled_started_at.replace(' ', 'T')) > new Date();
    const confirmCancel = async () => {
        const isConfirmed = await showConfirm({title: '등록한 수업을 취소할까요?', description: '회차가 돌아가고 회원에게 알려요.', confirmLabel: '수업 취소', cancelLabel: '닫기'});
        if (isConfirmed) cancelMutation.mutate(lesson.id);
    };

    return (
        <>
            <TitledBottomSheet isOpen={isOpen} onClose={onClose} title="수업 상세">
                <div className="px-[22px] pt-[19px]">
                    {/* 회원 이름은 API 값이라 잘리지 않게 줄을 바꿔 다 보여 준다 */}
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
                    {isCancelable && (
                        <button type="button" onClick={confirmCancel} disabled={cancelMutation.isPending} className={`mt-[16px] cursor-pointer pl-[2px] underline ${bodySmallClassName} ${secondaryTextClassName}`}>수업 등록 취소</button>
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

            {/* 다른 수업을 열면 이 시트가 그 수업으로 다시 그려지므로 모달도 그 수업으로 그린다 */}
            <LessonStartConfirmModal isOpen={isStartOpen} onClose={() => setIsStartOpen(false)} lesson={lesson} userName={lesson.center_user.name} centerUserId={lesson.center_user_id}/>
        </>
    );
}
