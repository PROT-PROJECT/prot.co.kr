import {useQuery} from "@tanstack/react-query";
import trainerReviewsApi from "@/lib/api/trainer/trainerReviewsApi";

export const trainerReviewSummaryQueryKey = ['trainer', 'reviews', 'summary'];

export default function useTrainerReviewSummaryQuery() {
    return useQuery({
        queryKey: trainerReviewSummaryQueryKey,
        queryFn: () => trainerReviewsApi.summary().then(response => response.data.data),
    });
}
