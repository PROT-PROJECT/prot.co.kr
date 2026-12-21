'use client';

import {useQuery} from "@tanstack/react-query";
import HomeIconDot from "@/components/app/HomeIconDot";
import notificationsApi from "@/lib/api/notificationsApi";

export default function HomeNotificationDot({className}) {
    const {data, isLoading, isError} = useQuery({
        queryKey: ['notification-summary'],
        queryFn: () => notificationsApi.summary().then(res => res.data.data),
        staleTime: 0,
    });

    if (isLoading || isError) return null;

    if (data.unread_count === 0) return null;

    return <HomeIconDot className={className}/>;
}
