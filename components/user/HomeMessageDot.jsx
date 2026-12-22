'use client';

import {useQuery} from "@tanstack/react-query";
import HomeIconDot from "@/components/app/HomeIconDot";
import conversationsApi from "@/lib/api/conversationsApi";

// 홈_회원(1:5768), 마이_회원(1:5194) 메시지 아이콘의 빨간 점 (Figma 점 레이어 1:5804, 봉투와 따로 있는 4px 점). 읽지 않은 메시지가 있는 대화가 있을 때만 그린다 (정해야할것 연동-27)
// 마이의 메시지 아이콘은 Figma 에 없지만 고객 요청(12-11)으로 마이에서도 대화 목록으로 바로 가게 더했다
// GET /api/conversations/unread-count 의 unread_conversation_count. 새 메시지가 오면 실시간 알림(AppRealtimeMessages)이 다시 받고, 웹소켓이 붙지 않은 동안을 위해 홈, 마이에 들어올 때마다 다시 받도록 staleTime 을 0 으로 둔다 (정해야할것 12-B)
// 쿼리 키는 대화를 읽음으로 바꾼 뒤(UserConversation) 무효화하는 ['conversations', 'unread-count'] 다
export const unreadConversationCountQueryKey = ['conversations', 'unread-count'];

// className: 점 자리. 두 화면의 아이콘이 달라 부르는 곳이 정한다 (HomeNotificationDot 과 같다)
export default function HomeMessageDot({className}) {
    const {data, isLoading, isError} = useQuery({
        queryKey: unreadConversationCountQueryKey,
        queryFn: () => conversationsApi.unreadCount().then(res => res.data.data),
        staleTime: 0,
    });

    // 점 하나라 받기 전 자리를 따로 그리지 않는다. 실패 문구는 axiosInstance 가 알림으로 띄운다
    if (isLoading || isError) return null;

    if (data.unread_conversation_count === 0) return null;

    return <HomeIconDot className={className}/>;
}
