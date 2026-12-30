import {useEffect} from "react";
import {useQueryClient} from "@tanstack/react-query";
import useCurrentMinute from "@/hooks/useCurrentMinute";
import {trainerHomeQueryKey} from "@/hooks/useTrainerHomeQuery";
import {LessonStatus} from "@/enums/statuses";
import {getMinutesUntil} from "@/lib/util/utils";

// 시작하지 않은 다음 수업(홈의 next_lesson)의 예약 시간이 끝나면 다음 수업 카드, 강조 행, 확인 필요 표시가 바뀌어 다시 받는다
// 서버 시각이 조금 늦어 같은 수업을 다시 주면 분이 바뀔 때 한 번 더 받는다. 홈 다음 수업 카드와 전체 일정이 같이 쓴다
export default function useNextLessonRefresh(nextLesson) {
    const queryClient = useQueryClient();
    const currentMinute = useCurrentMinute();
    const isNextLessonOver = nextLesson?.status === LessonStatus.SCHEDULED && getMinutesUntil(nextLesson.scheduled_ended_at) <= 0;

    useEffect(() => {
        if (!isNextLessonOver) return;
        queryClient.invalidateQueries({queryKey: trainerHomeQueryKey});
        queryClient.invalidateQueries({queryKey: ['trainer', 'lessons']});
    }, [isNextLessonOver, currentMinute, queryClient]);
}
