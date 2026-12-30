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

// 트레이너앱 메시지 회원 대화 목록 (GET /api/trainer/conversations, 설계 12 화면별 API 51). 메시지가 있는 대화가 최근 메시지순으로 온다
// 회원과의 대화와 대표가 보낸 대화가 같이 나온다 (정해야할것 12-A). 행 이름은 회원 이름, 대표는 '박지훈 대표' 다. Figma 처럼 행 왼쪽 프로필은 없다
// 새 메시지가 오면 실시간 알림(AppRealtimeMessages)이 다시 받는다. 웹소켓이 붙지 않은 동안(로컬, 연결 끊김)에도 최근 메시지가 보이게 화면에 들어올 때마다 다시 받도록 staleTime 을 0 으로 둔다 (정해야할것 12-B, 회원앱 대화 목록과 같다)
// 대화를 열어 읽으면 대화 상세가 ['trainer', 'conversations'] 를 무효화한다
// 대화 API 는 지금 센터가 없으면 거절해서('선택한 헬스장이 없습니다.') 근무 중인 헬스장이 없으면 부르지 않고 안내를 그린다. 지금 센터를 서버 값으로 맞추는 동안에는 목록 자리를 그린다
// 대화가 없으면 안내 아래에 회원 목록으로 가는 링크를 둔다. 대화는 회원 상세의 메시지 버튼으로 시작한다 (Figma 에 없음, 사용자 지시 12-11)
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

    // 실패 문구는 axiosInstance 가 알림으로 띄운다
    if (isError) return null;
    if (data === undefined) return <MessageListSkeleton hasAvatar={false}/>;

    if (getTotal(data) === 0) return <EmptyNoticeWithLink notice={<>아직 대화가 없어요.<br/>회원 목록에서 대화할 회원을 선택하세요.</>} href="/trainer/users" linkLabel="회원 목록 보기" isCentered className="pt-[200px]"/>;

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
