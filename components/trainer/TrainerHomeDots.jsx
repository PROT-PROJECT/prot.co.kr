'use client';

import {useQuery} from "@tanstack/react-query";
import {trainerNotificationSummaryQueryKey} from "@/components/app/AppNotificationBoard";
import HomeIconDot from "@/components/app/HomeIconDot";
import useTrainerHomeQuery from "@/hooks/useTrainerHomeQuery";
import trainerNotificationsApi from "@/lib/api/trainer/trainerNotificationsApi";

export function TrainerMessageDot({className}) {
    const {data, isLoading, isError} = useTrainerHomeQuery();

    if (isLoading || isError || data.unread_conversation_count === 0) return null;

    return <HomeIconDot className={className}/>;
}

export function TrainerNotificationDot({className}) {
    const {data, isLoading, isError} = useQuery({
        queryKey: trainerNotificationSummaryQueryKey,
        queryFn: () => trainerNotificationsApi.summary().then(response => response.data.data),
        staleTime: 0,
    });

    if (isLoading || isError || data.unread_count === 0) return null;

    return <HomeIconDot className={className}/>;
}
