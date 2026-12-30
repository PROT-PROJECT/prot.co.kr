'use client';

import {useEffect} from "react";
import {useQuery} from "@tanstack/react-query";
import ConfirmModal from "@/components/app/ConfirmModal";
import JournalAttachmentSection from "@/components/app/JournalAttachmentSection";
import useLinkPreviewQuery from "@/hooks/useLinkPreviewQuery";
import {detailBox} from "@/components/app/DialogHost";
import {FormatBodyPart} from "@/enums/types";
import ownerLessonsApi from "@/lib/api/owner/ownerLessonsApi";
import {formatHourMinutes, formatMonthDay, formatWorkoutWeight} from "@/lib/util/utils";

// 대표 웹 수업일지 창 (Figma 14 수업일지 / 회차 상세). 대시보드, 트레이너 관리, 회원 상세가 같이 쓴다
// 회원에게 보내기 전 일지는 서버가 내용을 내려주지 않는다
// onMember: '회원 상세로' 를 누를 때. 없으면 닫는다 (회원 상세 위에서 열었을 때)
export default function LessonJournalPanel({isOpen, onClose, lessonId, onMember = onClose}) {
    const {data: lesson, isError, isPlaceholderData} = useQuery({
        queryKey: ['owner', 'lessons', lessonId],
        queryFn: () => ownerLessonsApi.show(lessonId).then(response => response.data.data),
        enabled: isOpen && lessonId !== null,
    });
    // 받지 못하면(안내는 axiosInstance 가 띄운다) 연 쪽의 열림 상태를 되돌린다
    useEffect(() => {
        if (isOpen && isError) onClose();
    }, [isOpen, isError, onClose]);
    const isLoaded = lesson !== undefined && !isPlaceholderData;
    const journal = isLoaded && lesson.journal?.written_at ? lesson.journal : null;
    const exerciseLines = journal?.exercises.filter(exercise => exercise.best_set).map(exercise => `${exercise.exercise.name} · ${formatWorkoutWeight(exercise.best_set.weight)} × ${exercise.best_set.reps}회 ${exercise.sets?.length ? ` × ${exercise.sets.length}세트` : ''}`).join('\n');
    const totalVolume = journal?.exercises.flatMap(exercise => exercise.sets ?? []).reduce((sum, set) => sum + set.weight * set.reps, 0);
    // 시안에 없지만 원래 있던 값: 트레이너, 운동 시간, 세트 기록이 없는 운동
    const trainerLine = isLoaded ? [`${lesson.trainer.name} 트레이너`, lesson.duration_minutes !== null && `운동 ${formatHourMinutes(lesson.duration_minutes)}`].filter(Boolean).join(' · ') : null;
    const unrecorded = journal?.exercises.filter(exercise => !exercise.best_set).map(exercise => exercise.exercise.name).join(', ');
    const summary = journal === null
        ? '아직 작성되지 않은 수업일지예요'
        : [formatMonthDay(lesson.scheduled_started_at), journal.body_part && FormatBodyPart[journal.body_part], totalVolume > 0 && `총 ${totalVolume.toLocaleString()}kg`].filter(Boolean).join(' · ');

    return (
        <ConfirmModal isOpen={isOpen && isLoaded} onClose={onClose} title={isLoaded ? `${lesson.center_user.name} 회원 · ${lesson.round}회차` : ''} description={isLoaded ? summary : null} cancelLabel={null} confirmLabel="회원 상세로" onConfirm={() => onMember(lesson)}>
            {detailBox([exerciseLines, unrecorded && `세트 기록 없음 · ${unrecorded}`].filter(Boolean).join('\n'))}
            {isLoaded && <p className="w-full text-[length:var(--prot-bodysmall-fontsize)] text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{trainerLine}</p>}
            {/* 시안에 없는 값. 원래 있던 정보라 아래에 둔다 (예비 시안). 길면 여기만 굴린다 */}
            {journal !== null && (
                <div className="flex max-h-[30vh] w-full shrink-0 flex-col gap-[8px] overflow-y-auto">
                    {detailBox([
                        ...journal.exercises.filter(exercise => exercise.comment).map(exercise => `${exercise.exercise.name} 코멘트 · ${exercise.comment}`),
                        journal.review && `오늘 총평 (${formatMonthDay(journal.written_at)}) · ${journal.review}`,
                    ].filter(Boolean).join('\n'))}
                    {journal.link_url && <JournalAttachment lessonId={lesson.id} linkUrl={journal.link_url}/>}
                </div>
            )}
        </ConfirmModal>
    );
}

function JournalAttachment({lessonId, linkUrl}) {
    const {preview} = useLinkPreviewQuery({
        url: linkUrl,
        // 트레이너가 링크를 바꾸면 미리보기도 새로 받는다
        queryKey: ['owner', 'lessons', lessonId, 'link-preview', linkUrl],
        fetchPreview: (config) => ownerLessonsApi.linkPreview(lessonId, config),
    });

    return <JournalAttachmentSection preview={preview} titleAs="h3" titleClassName="sr-only"/>;
}
