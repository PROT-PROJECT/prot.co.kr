'use client';

import {useId, useState} from "react";
import {useRouter} from "next/navigation";
import {useInfiniteQuery, useMutation, useQueryClient} from "@tanstack/react-query";
import SidePanel from "@/components/owner/SidePanel";
import NotificationHistoryModal from "@/components/owner/NotificationHistoryModal";
import OwnerPanelTitleRow from "@/components/owner/OwnerPanelTitleRow";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import {detailPanelBodyClassName, detailPanelClassName} from "@/components/owner/TrainerUserDetailPanel";
import {panelCardClassName} from "@/components/owner/TrainerUserListPanel";
import {bodySmallClassName, borderColorClassName, brandTextClassName, captionClassName, primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import useAuth from "@/hooks/useAuth";
import ownerNotificationsApi from "@/lib/api/owner/ownerNotificationsApi";
import ownerCentersApi from "@/lib/api/owner/ownerCentersApi";
import {formatReceivedTime, getNextPageParam} from "@/lib/util/utils";

// 대표 알림 (Figma '알림 / 우측 패널'). 머리줄의 '알림' 버튼으로 연다
const typeLabels = {
    OWNER_INQUIRY_RECEIVED: '회원 문의',
    OWNER_CONSULTATION_REQUESTED: '상담 신청',
    OWNER_NOTICE_PUBLISHED: '공지',
    OWNER_COUPON_USED: '쿠폰',
    OWNER_LESSON_DISPUTED: '수업 확인',
    OWNER_LESSON_RESTORED: '회차 복구',
    OWNER_SUBSCRIPTION_PAID: '센터 이용 요금',
    OWNER_HQ_NOTICE: '본사 공지',
    OWNER_PAUSE_REQUESTED: '휴회',
    OWNER_SETTLEMENT_OBJECTED: '정산',
    OWNER_LESSON_REQUESTED: '승인 요청',
};
const chipClassName = 'flex h-[36px] cursor-pointer items-center rounded-full border px-[14px] font-bold whitespace-nowrap';
const selectedChipClassName = 'border-transparent bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';

// summary: {total_count, unread_count} (받기 전이면 undefined)
export default function OwnerNotificationPanel({isOpen, onClose, summary}) {
    const titleId = useId();
    const router = useRouter();
    const queryClient = useQueryClient();
    const {updateUser} = useAuth('owner');
    const {data: center} = useOwnerCenterQuery();
    const [isUnreadOnly, setIsUnreadOnly] = useState(false);
    const [isHistoryOpen, setIsHistoryOpen] = useState(false);

    const listQuery = useInfiniteQuery({
        queryKey: ['owner', 'notifications', 'list', isUnreadOnly],
        queryFn: ({pageParam}) => ownerNotificationsApi.index({page: pageParam, unread: isUnreadOnly ? 1 : 0}).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
        enabled: isOpen,
        staleTime: 0,
    });
    const notifications = listQuery.data?.pages.flatMap(page => page.data);

    const refresh = () => queryClient.invalidateQueries({queryKey: ['owner', 'notifications']});
    const readAllMutation = useMutation({mutationFn: () => ownerNotificationsApi.readAll(), onSuccess: refresh});

    // 읽음으로 바꾸고 그 화면으로 간다. 다른 지점의 알림이면 그 지점을 고른 뒤 간다
    const openMutation = useMutation({
        mutationFn: async (notification) => {
            if (notification.read_at === null) await ownerNotificationsApi.read(notification.id);

            if (notification.center_id !== null && notification.center_id !== center?.id) {
                const response = await ownerCentersApi.select(notification.center_id);
                updateUser(response.data.data);
                await queryClient.resetQueries({queryKey: ['owner']});
            }
        },
        onSuccess: (_, notification) => {
            refresh();
            // 같은 지점이면 대시보드의 승인 요청 카드를 다시 받아야 새 요청이 보인다
            queryClient.invalidateQueries({queryKey: ['owner', 'lesson-requests']});
            setIsHistoryOpen(false);
            onClose();
            if (notification.url !== null) router.push(notification.url);
        },
    });

    const tabs = [
        {key: false, label: '전체', count: summary?.total_count},
        {key: true, label: '읽지 않음', count: summary?.unread_count},
    ];

    return (
        <>
        <SidePanel isOpen={isOpen} onClose={onClose} dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy={titleId} panelClassName={detailPanelClassName} resetScrollOnOpen>
            <div className={detailPanelBodyClassName}>
                <OwnerPanelTitleRow titleId={titleId} title="알림" onBack={onClose}/>

                <div className="mt-[24px] flex items-center justify-between gap-[12px]">
                    <div className="flex gap-[6px]">
                        {tabs.map(tab => (
                            <button key={tab.label} type="button" aria-pressed={isUnreadOnly === tab.key} onClick={() => setIsUnreadOnly(tab.key)} className={`${chipClassName} ${captionClassName} ${isUnreadOnly === tab.key ? selectedChipClassName : `${borderColorClassName} ${primaryTextClassName}`}`}>
                                {tab.count === undefined ? tab.label : `${tab.label} ${tab.count}`}
                            </button>
                        ))}
                        <button type="button" aria-haspopup="dialog" onClick={() => setIsHistoryOpen(true)} className={`${chipClassName} ${captionClassName} ${borderColorClassName} ${primaryTextClassName}`}>전체 내역</button>
                    </div>
                    <button type="button" onClick={() => readAllMutation.mutate()} disabled={readAllMutation.isPending || !summary?.unread_count} className={`cursor-pointer font-medium whitespace-nowrap disabled:cursor-default disabled:opacity-40 ${captionClassName} ${secondaryTextClassName}`}>모두 읽음 처리</button>
                </div>

                <ul className="mt-[16px] flex flex-col gap-[10px]">
                    {listQuery.isLoading && Array.from({length: 3}, (_, index) => <li key={index}><Skeleton className="h-[96px] rounded-[20px]"/></li>)}
                    {notifications?.map(notification => (
                        <li key={notification.id}>
                            <button type="button" onClick={() => openMutation.mutate(notification)} disabled={openMutation.isPending} className={`block w-full cursor-pointer p-[15px] text-left ${panelCardClassName}`}>
                                <span className={`flex items-center gap-[10px] font-medium ${captionClassName} ${secondaryTextClassName}`}>
                                    {notification.read_at === null && <span className="rounded-[8px] bg-[rgba(245,67,54,0.1)] px-[8px] py-[4px] font-bold text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-brand-primary)]">새 알림</span>}
                                    <span>{typeLabels[notification.type]}</span>
                                    <span className="ml-auto whitespace-nowrap">{formatReceivedTime(notification.created_at)}</span>
                                </span>
                                <span className={`mt-[10px] block font-bold wrap-anywhere ${bodySmallClassName} ${primaryTextClassName}`}>{notification.title}</span>
                                <span className="mt-[4px] flex items-start justify-between gap-[10px]">
                                    <span className={`min-w-0 font-normal wrap-anywhere ${captionClassName} ${secondaryTextClassName}`}>{notification.message}</span>
                                    {notification.handle_status === 'TODO' && <span className={`flex-none font-bold ${captionClassName} ${brandTextClassName}`}>{notification.type === 'OWNER_CONSULTATION_REQUESTED' ? '상담 확인' : '미처리'}</span>}
                                </span>
                            </button>
                        </li>
                    ))}
                </ul>

                {notifications?.length === 0 && <EmptyNotice className="mt-[24px] text-center">{isUnreadOnly ? '읽지 않은 알림이 없어요' : '아직 받은 알림이 없어요'}</EmptyNotice>}
                {listQuery.hasNextPage && (
                    <button type="button" onClick={() => listQuery.fetchNextPage()} disabled={listQuery.isFetchingNextPage} className={`mt-[12px] flex h-[40px] w-full cursor-pointer items-center justify-center rounded-[12px] border font-bold ${borderColorClassName} ${captionClassName} ${primaryTextClassName}`}>더 보기</button>
                )}
            </div>
        </SidePanel>
        {/* 패널 안에 두면 표가 패널 폭에 갇힌다 */}
        {isHistoryOpen && <NotificationHistoryModal onClose={() => setIsHistoryOpen(false)} onOpen={openMutation.mutate} onReadAll={() => readAllMutation.mutate()} summary={summary} typeLabels={typeLabels} isBusy={openMutation.isPending}/>}
        </>
    );
}
