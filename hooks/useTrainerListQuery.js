import {useInfiniteQuery} from "@tanstack/react-query";
import trainersApi from "@/lib/api/trainersApi";
import {getNextPageParam} from "@/lib/util/utils";

export default function useTrainerListQuery(form, {enabled = true, placeholderData} = {}) {
    return useInfiniteQuery({
        queryKey: ['trainers', form],
        queryFn: ({pageParam}) => trainersApi.index({...form, page: pageParam}).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
        staleTime: 0,
        enabled,
        ...(placeholderData && {placeholderData}),
    });
}
