'use client';

import {useEffect} from "react";
import {useQuery} from "@tanstack/react-query";
import ConfirmModal from "@/components/app/ConfirmModal";
import {detailBox} from "@/components/app/DialogHost";
import {FormatBodyPart} from "@/enums/types";
import ownerLessonsApi from "@/lib/api/owner/ownerLessonsApi";
import {formatMonthDay, formatNumber, formatWorkoutWeight} from "@/lib/util/utils";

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
    const exerciseLines = journal?.exercises.filter(exercise => exercise.best_set).map(exercise => `${exercise.exercise.name} · ${formatWorkoutWeight(exercise.best_set.weight)} × ${exercise.best_set.reps}회 × ${exercise.sets?.length ?? 0}세트`).join('\n');
    const totalVolume = journal?.exercises.flatMap(exercise => exercise.sets ?? []).reduce((sum, set) => sum + set.weight * set.reps, 0);
    const summary = journal === null
        ? '아직 작성되지 않은 수업일지예요'
        : [formatMonthDay(lesson.scheduled_started_at), journal.body_part && FormatBodyPart[journal.body_part], totalVolume > 0 && `총 ${formatNumber(totalVolume)}kg`].filter(Boolean).join(' · ');

    return (
        <ConfirmModal isOpen={isOpen && isLoaded} onClose={onClose} title={isLoaded ? `${lesson.center_user.name} 회원 · ${lesson.round}회차` : ''} description={isLoaded ? summary : null} cancelLabel={null} confirmLabel="회원 상세로" onConfirm={() => onMember(lesson)}>
            {detailBox(exerciseLines)}
        </ConfirmModal>
    );
}
