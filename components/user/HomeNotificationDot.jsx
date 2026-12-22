'use client';

import {useQuery} from "@tanstack/react-query";
import HomeIconDot from "@/components/app/HomeIconDot";
import notificationsApi from "@/lib/api/notificationsApi";

// 홈_회원(1:5768), 마이_회원(1:5194) 종 아이콘의 점. 읽지 않은 알림(GET /api/notifications/summary 의 unread_count)이 있을 때만 그린다 (03, 15)
// 쿼리 키는 알림 화면의 모두 읽음이 무효화하는 알림 요약 키(['notification-summary'])다
// 새 알림(예약 승인, 반려, 수업일지 도착)은 실시간으로 받지 않아 메시지 점(HomeMessageDot)처럼 화면에 들어올 때마다 다시 받도록 staleTime 을 0 으로 둔다
// 앱을 보고 있는 중에 그 알림의 푸시가 오면 AppPushNotifications 가 이 키를 무효화해 바로 다시 받는다
// className: 점 자리. 두 화면의 종 아이콘 크기가 달라 부르는 곳이 정한다
export default function HomeNotificationDot({className}) {
    const {data, isLoading, isError} = useQuery({
        queryKey: ['notification-summary'],
        queryFn: () => notificationsApi.summary().then(res => res.data.data),
        staleTime: 0,
    });

    // 점 하나라 받기 전 자리를 따로 그리지 않는다. 실패 문구는 axiosInstance 가 알림으로 띄운다
    if (isLoading || isError) return null;

    if (data.unread_count === 0) return null;

    return <HomeIconDot className={className}/>;
}
