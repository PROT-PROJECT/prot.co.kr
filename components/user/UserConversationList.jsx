'use client';

import {useInfiniteQuery} from "@tanstack/react-query";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import {EmptyNoticeWithLink} from "@/components/app/EmptyNoticeLink";
import {MessageListRow, MessageListSkeleton} from "@/components/app/MessageList";
import {userConversationsQueryKey} from "@/hooks/useConversationQueries";
import conversationsApi from "@/lib/api/conversationsApi";
import {formatMessageListTime, formatMessagePreview, formatUserConversationName, getGivenNameInitial, getNextPageParam, getTotal, getUserConversationPartner} from "@/lib/util/utils";

export default function UserConversationList() {
    const {data, isLoading, isError, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: userConversationsQueryKey,
        queryFn: ({pageParam}) => conversationsApi.index({page: pageParam}).then(res => res.data),
        initialPageParam: 1,
        getNextPageParam,
        staleTime: 0,
    });

    if (isLoading) return <MessageListSkeleton/>;

    if (isError) return null;

    if (getTotal(data) === 0) {
        return <EmptyNoticeWithLink className="mt-[40px]" notice="아직 주고받은 메시지가 없어요" href="/trainers" linkLabel="트레이너 찾기" isCentered/>;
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
