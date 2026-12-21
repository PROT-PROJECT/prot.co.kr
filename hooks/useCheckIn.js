import {useMutation, useQueryClient} from "@tanstack/react-query";
import {growthQueryKey} from "@/hooks/useGrowthQuery";
import {pointSummaryQueryKey} from "@/hooks/usePointSummaryQuery";
import {todayWorkoutQueryKey} from "@/hooks/useTodayWorkoutQuery";
import checkInsApi from "@/lib/api/checkInsApi";
import {CHECK_IN_NO_MEMBERSHIP_MESSAGE} from "@/lib/util/constants";
import {isRejectedWith} from "@/lib/util/utils";

export default function useCheckIn({onCheckedIn = () => {}, onNoMembership = () => {}, requestConfig = {}}) {
    const queryClient = useQueryClient();

    const invalidateCheckIns = () => Promise.all([
        queryClient.invalidateQueries({queryKey: ['check-ins']}),
        queryClient.invalidateQueries({queryKey: pointSummaryQueryKey}),
        queryClient.invalidateQueries({queryKey: ['coupons']}),
        queryClient.invalidateQueries({queryKey: ['mypage']}),
        queryClient.invalidateQueries({queryKey: growthQueryKey}),
        queryClient.invalidateQueries({queryKey: todayWorkoutQueryKey}),
    ]);

    const checkInMutation = useMutation({
        mutationFn: (params) => checkInsApi.store(params, {...requestConfig, skipAlertMessages: [CHECK_IN_NO_MEMBERSHIP_MESSAGE]}).then(response => response.data.data),
        onSuccess: (checkIn) => {
            onCheckedIn(checkIn);
            return invalidateCheckIns();
        },
        onError: (error) => {
            if (isRejectedWith(error, CHECK_IN_NO_MEMBERSHIP_MESSAGE)) onNoMembership();
        },
    });

    return {
        checkIn: checkInMutation.mutate,
        isPending: checkInMutation.isPending,
    };
}
