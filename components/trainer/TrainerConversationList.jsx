'use client';

import {useInfiniteQuery} from "@tanstack/react-query";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import {EmptyNoticeWithLink} from "@/components/app/EmptyNoticeLink";
import {MessageListRow, MessageListSkeleton} from "@/components/app/MessageList";
import NoCenterNotice from "@/components/trainer/NoCenterNotice";
import {trainerConversationsQueryKey} from "@/hooks/useConversationQueries";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";
import trainerConversationsApi from "@/lib/api/trainer/trainerConversationsApi";
import {formatMessageListTime, formatTrainerConversationName, formatTrainerMessagePreview, getNextPageParam, getTotal} from "@/lib/util/utils";

export default function TrainerConversationList() {
    const {isChecked, hasCenter, canLoadCenterData} = useTrainerCenterStatus();
    const {data, isError, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: trainerConversationsQueryKey,
        queryFn: ({pageParam}) => trainerConversationsApi.index({page: pageParam}).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
        staleTime: 0,
        enabled: canLoadCenterData,
    });

    if (isChecked && !hasCenter) return <NoCenterNotice className="px-[20px]" isCentered/>;

    if (isError) return null;
    if (data === undefined) return <MessageListSkeleton hasAvatar={false}/>;

    if (getTotal(data) === 0) return <EmptyNoticeWithLink notice="아직 주고받은 메시지가 없어요" href="/trainer/users" linkLabel="회원 목록 바로가기" isCentered/>;

    return (
        <>
            <ul>
                <InfiniteList data={data} renderer={conversation => (
                    <MessageListRow
                        key={conversation.id}
                        href={`/trainer/messages/${conversation.id}`}
                        hasAvatar={false}
                        name={formatTrainerConversationName(conversation)}
                        lastMessage={formatTrainerMessagePreview(conversation.latest_message)}
                        time={formatMessageListTime(conversation.latest_message.created_at)}
                        unreadCount={conversation.unread_count}
                    />
                )}/>
            </ul>
            <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
        </>
    );
}
