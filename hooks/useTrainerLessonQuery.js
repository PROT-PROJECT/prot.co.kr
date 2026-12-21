import {useQuery} from "@tanstack/react-query";
import trainerLessonsApi from "@/lib/api/trainer/trainerLessonsApi";

export const trainerLessonQueryKey = (lessonId) => ['trainer', 'lessons', lessonId];

export default function useTrainerLessonQuery(lessonId, options = {}) {
    return useQuery({
        queryKey: trainerLessonQueryKey(lessonId),
        queryFn: () => trainerLessonsApi.show(lessonId).then(response => response.data.data),
        staleTime: 0,
        ...options,
    });
}
