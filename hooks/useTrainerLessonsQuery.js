import {useInfiniteQuery} from "@tanstack/react-query";
import trainerLessonsApi from "@/lib/api/trainer/trainerLessonsApi";
import {getNextPageParam} from "@/lib/util/utils";

export default function useTrainerLessonsQuery(form, enabled) {
    return useInfiniteQuery({
        queryKey: ['trainer', 'lessons', form],
        queryFn: ({pageParam}) => trainerLessonsApi.index({...form, page: pageParam}).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
        enabled,
    });
}
