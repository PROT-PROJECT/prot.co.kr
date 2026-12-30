'use client';

import {useInfiniteQuery} from "@tanstack/react-query";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import UserEmptyState from "@/components/user/UserEmptyState";
import {MessageListRow, MessageListSkeleton} from "@/components/app/MessageList";
import {userConversationsQueryKey} from "@/hooks/useConversationQueries";
import conversationsApi from "@/lib/api/conversationsApi";
import {formatMessageListTime, formatMessagePreview, formatUserConversationName, getGivenNameInitial, getNextPageParam, getTotal, getUserConversationPartner} from "@/lib/util/utils";

// 회원앱 메시지 대화 목록 (GET /api/conversations). 지금 센터 명부 행의 대화 가운데 메시지가 있는 것이 최근 메시지순으로 온다
// 트레이너와의 대화와 대표가 보낸 대화가 같이 나온다 (정해야할것 12-A). 더보기가 없어 무한스크롤로 받는다
// 새 메시지가 오면 실시간 알림(AppRealtimeMessages)이 다시 받는다. 웹소켓이 붙지 않은 동안(로컬, 연결 끊김)에도 최근 메시지가 보이게 화면에 들어올 때마다 다시 받도록 staleTime 을 0 으로 둔다 (정해야할것 12-B)
// 프로필 글자는 Figma 대로 상대 이름의 성을 뺀 첫 글자다 (김민수 → 민, 정해야할것 연동-12)
// 대화가 없으면 안내 아래에 트레이너 찾기(/trainers) 링크를 둔다. 대화는 트레이너 프로필의 메시지 버튼으로 시작한다 (Figma 에 없음, 사용자 지시 12-11)
export default function UserConversationList() {
    const {data, isLoading, isError, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: userConversationsQueryKey,
        queryFn: ({pageParam}) => conversationsApi.index({page: pageParam}).then(res => res.data),
        initialPageParam: 1,
        getNextPageParam,
        staleTime: 0,
    });

    if (isLoading) return <MessageListSkeleton/>;

    // 실패 문구는 axiosInstance 가 알림으로 띄운다. 선택한 헬스장이 없다는 거절은 CenterGuard 가 내 정보를 다시 받은 뒤 띄우거나 센터 선택으로 보낸다
    if (isError) return null;

    if (getTotal(data) === 0) {
        return <UserEmptyState className="mt-[150px]" title="아직 나눈 대화가 없어요" description={'트레이너의 프로필에서 메시지를 눌러\n궁금한 점을 물어보세요.'} actionLabel="트레이너 찾기" href="/trainers"/>;
    }

    return (
        <>
            <ul>
                <InfiniteList data={data} renderer={conversation => (
                    <MessageListRow
                        key={conversation.id}
                        href={`/messages/${conversation.id}`}
                        initial={getGivenNameInitial(getUserConversationPartner(conversation).name)}
                        name={formatUserConversationName(conversation)}
                        lastMessage={formatMessagePreview(conversation.latest_message)}
                        time={formatMessageListTime(conversation.latest_message.created_at)}
                        unreadCount={conversation.unread_count}
                    />
                )}/>
            </ul>
            <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
        </>
    );
}
