'use client';

import {useQuery} from "@tanstack/react-query";
import {trainerNotificationSummaryQueryKey} from "@/components/app/AppNotificationBoard";
import HomeIconDot from "@/components/app/HomeIconDot";
import useTrainerHomeQuery from "@/hooks/useTrainerHomeQuery";
import trainerNotificationsApi from "@/lib/api/trainer/trainerNotificationsApi";

// 트레이너앱 홈(1:10657)과 마이 머리줄 아이콘의 빨간 점 (03 화면별 API). 점 하나라 받기 전 자리를 따로 그리지 않는다. 실패 문구는 axiosInstance 가 띄운다
// 마이는 Figma 에 아이콘이 없지만 사용자 지시(12-11)로 회원앱 마이처럼 메시지, 알림 아이콘을 둔다
// className: 점 자리. 홈과 마이의 아이콘 크기가 달라 부르는 곳이 정한다 (회원앱 HomeMessageDot, HomeNotificationDot 과 같다)

// 메시지 아이콘 점. 읽지 않은 메시지가 있는 대화(unread_conversation_count)가 있을 때만 그린다
// Figma 메시지 아이콘은 점이 그림 안에 있어 늘 보여서, 점 없는 말풍선(MessageIcon) 위에 이 점을 그린다 (정해야할것 연동-27)
export function TrainerMessageDot({className}) {
    const {data, isLoading, isError} = useTrainerHomeQuery();

    if (isLoading || isError || data.unread_conversation_count === 0) return null;

    return <HomeIconDot className={className}/>;
}

// 종 아이콘 점. 읽지 않은 알림(unread_count)이 있을 때만 그린다
// 알림 요약(GET /api/trainer/notifications/summary)은 알림 화면과 같은 키라 모두 읽음이 무효화한다 (AppNotificationBoard)
// 새 알림(예약 신청, 변경, 취소)은 실시간으로 받지 않아 메시지 점(useTrainerHomeQuery)처럼 홈, 마이에 들어올 때마다 다시 받도록 staleTime 을 0 으로 둔다
// 앱을 보고 있는 중에 그 알림의 푸시가 오면 AppPushNotifications 가 이 키를 무효화해 바로 다시 받는다
export function TrainerNotificationDot({className}) {
    const {data, isLoading, isError} = useQuery({
        queryKey: trainerNotificationSummaryQueryKey,
        queryFn: () => trainerNotificationsApi.summary().then(response => response.data.data),
        staleTime: 0,
    });

    if (isLoading || isError || data.unread_count === 0) return null;

    return <HomeIconDot className={className}/>;
}
