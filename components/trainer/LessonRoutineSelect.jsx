'use client';

import {useState} from "react";
import {useRouter, useSearchParams} from "next/navigation";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {routineStartButtonClassName} from "@/components/app/RoutineList";
import LessonStartMissedModal from "@/components/trainer/LessonStartMissedModal";
import TrainerRoutineList from "@/components/trainer/TrainerRoutineList";
import trainerLessonsApi from "@/lib/api/trainer/trainerLessonsApi";

const startLabel = '수업 시작';

export default function LessonRoutineSelect({centerUserId}) {
    const router = useRouter();
    const lessonId = useSearchParams().get('lesson');
    const queryClient = useQueryClient();

    const [missedLesson, setMissedLesson] = useState(null);
    const [isMissedOpen, setIsMissedOpen] = useState(false);
    const startMutation = useMutation({
        mutationFn: async (routineId) => {
            const lesson = await trainerLessonsApi.show(lessonId).then(response => response.data.data);
            if (lesson.is_start_missed === 1) return lesson;
            await trainerLessonsApi.start(lessonId, {routine_id: routineId});
            return null;
        },
        onSuccess: (startMissedLesson) => {
            if (startMissedLesson === null) {
                router.replace(`/trainer/lessons/${lessonId}`);
            } else {
                setMissedLesson(startMissedLesson);
                setIsMissedOpen(true);
            }
            return Promise.all([
                queryClient.invalidateQueries({queryKey: ['trainer', 'lessons']}),
                queryClient.invalidateQueries({queryKey: ['trainer', 'users']}),
                queryClient.invalidateQueries({queryKey: ['trainer', 'home']}),
            ]);
        },
    });

    const isStartDisabled = lessonId === null || startMutation.isPending || startMutation.isSuccess;

    return (
        <>
            <TrainerRoutineList
                centerUserId={centerUserId}
                onlySaved
                startLabel={startLabel}
                emptyNotice="저장한 일지가 없어요"
                emptyLink={{href: `/trainer/users/${centerUserId}/routines/new`, label: '일지 작성하기'}}
                renderAction={routine => (
                    <button type="button" onClick={() => startMutation.mutate(routine.id)} disabled={isStartDisabled} className={`cursor-pointer disabled:cursor-default ${routineStartButtonClassName}`}>
                        {startLabel}
                    </button>
                )}
            />
            {missedLesson !== null && <LessonStartMissedModal isOpen={isMissedOpen} onClose={() => setIsMissedOpen(false)} lesson={missedLesson} userName={missedLesson.center_user.name}/>}
        </>
    );
}
