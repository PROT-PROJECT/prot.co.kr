'use client';

import {useId, useState} from "react";
import {useInfiniteQuery} from "@tanstack/react-query";
import CenterModal from "@/components/app/CenterModal";
import Skeleton from "@/components/app/Skeleton";
import {bodySmallClassName, borderColorClassName, captionClassName, primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import ownerNotificationsApi from "@/lib/api/owner/ownerNotificationsApi";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import {formatKoreanDate, formatReceivedTime, getNextPageParam} from "@/lib/util/utils";

// 대표 알림 내역 표 (Figma '통합 알림 / 전체 내역' 2186:64057)
const rowClassName = `grid min-w-[760px] grid-cols-[0.8fr_0.8fr_3fr_0.8fr_0.7fr_0.9fr] items-center gap-[8px] px-[12px] text-center ${borderColorClassName}`;
const buttonClassName = `cursor-pointer rounded-[10px] border font-bold disabled:cursor-default disabled:opacity-40 ${borderColorClassName} ${captionClassName}`;
// 시안은 '이름 / 내용' 순이다. 내용(message)에 이름이 오는 종류는 앞에 두고, 센터 이름이 오는 종류는 지금 센터면 제목만 둔다
const getContent = ({type, title, message, center_id: centerId}, currentCenterId) => {
    if (['OWNER_INQUIRY_RECEIVED', 'OWNER_CONSULTATION_REQUESTED', 'OWNER_LESSON_DISPUTED', 'OWNER_COUPON_USED'].includes(type)) return `${message} / ${title}`;
    if (['OWNER_NOTICE_PUBLISHED', 'OWNER_SUBSCRIPTION_PAID'].includes(type) && (centerId === null || centerId === currentCenterId)) return title;

    return `${title} / ${message}`;
};
const primaryButtonClassName = 'flex h-[44px] w-full cursor-pointer items-center justify-center rounded-[14px] bg-[var(--prot-color-brand-primary)] font-bold text-white dark:bg-[var(--prot-dark-brand-primary)]';
const openLabels = {OWNER_INQUIRY_RECEIVED: '답변하기', OWNER_CONSULTATION_REQUESTED: '상담 상세', OWNER_LESSON_DISPUTED: '수업 확인', OWNER_NOTICE_PUBLISHED: '공지 보기'};

function getStatusLabel(notification) {
    if (notification.handle_status === 'TODO') return '미처리';
    if (notification.handle_status === 'DELETED') return '삭제됨';
    if (notification.handle_status === 'DONE') return notification.type === 'OWNER_INQUIRY_RECEIVED' ? '답변 완료' : '처리 완료';
    return notification.type === 'OWNER_NOTICE_PUBLISHED' ? '게시 완료' : '—';
}

export default function NotificationHistoryModal({onClose, onOpen, onReadAll, summary, typeLabels, isBusy}) {
    const titleId = useId();
    const {data: center} = useOwnerCenterQuery();
    const [filter, setFilter] = useState('all');
    const listQuery = useInfiniteQuery({
        queryKey: ['owner', 'notifications', 'history', filter],
        queryFn: ({pageParam}) => ownerNotificationsApi.index({page: pageParam, unread: filter === 'unread' ? 1 : 0, unhandled: filter === 'unhandled' ? 1 : 0}).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
        staleTime: 0,
    });
    const notifications = listQuery.data?.pages.flatMap(page => page.data);
    // 삭제된 내역은 이동하지 않고 안내한 뒤 목록에 남는다
    const [isDeletedOpen, setIsDeletedOpen] = useState(false);
    const open = (notification) => notification.handle_status === 'DELETED' ? setIsDeletedOpen(true) : onOpen(notification);
    const tabs = [
        ['all', '전체', summary?.total_count],
        ['unread', '읽지 않음', summary?.unread_count],
        ['unhandled', '미처리', summary?.unhandled_count],
    ];

    return (
        <CenterModal isOpen onClose={onClose} closeOnDimClick dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy={titleId} panelClassName="flex max-h-[calc(100dvh-48px)] max-w-[1120px] flex-col rounded-[24px] bg-[var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-background-main)]">
            <h2 id={titleId} className={`px-[26px] pt-[26px] font-bold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>알림 내역</h2>

            <div className={`min-h-0 overflow-y-auto px-[26px] pt-[8px] pb-[26px] ${bodySmallClassName} ${primaryTextClassName}`}>
                {center?.name && <p className={`mb-[12px] ${secondaryTextClassName}`}>{`${center.name} · ${formatKoreanDate(new Date())}`}</p>}
                <div className="flex flex-wrap items-center gap-[8px]">
                    {tabs.map(([key, label, count]) => (
                        <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)} className={`h-[36px] px-[16px] ${buttonClassName} ${filter === key ? 'border-transparent bg-[var(--prot-color-brand-primary)] text-white' : ''}`}>{count === undefined ? label : `${label} ${count}`}</button>
                    ))}
                    <button type="button" onClick={onReadAll} disabled={!summary?.unread_count} className={`ml-auto h-[36px] px-[16px] ${buttonClassName}`}>모두 읽음 처리</button>
                </div>

                <div role="table" aria-label="알림 내역" className={`mt-[14px] overflow-x-auto rounded-[12px] border ${borderColorClassName}`}>
                    <div role="row" className={`${rowClassName} h-[46px] bg-[var(--prot-color-supporting-f7f7f7)] font-bold dark:bg-[var(--prot-dark-background-secondary)] ${captionClassName} ${secondaryTextClassName}`}>
                        {['읽음 상태', '유형', '내용', '처리 상태', '시각', '바로가기'].map(label => <span key={label} role="columnheader">{label}</span>)}
                    </div>
                    {notifications?.map(notification => (
                        <div role="row" key={notification.id} className={`${rowClassName} min-h-[78px] border-t py-[10px]`}>
                            <span role="cell" className={secondaryTextClassName}>{notification.read_at === null ? '읽지 않음' : '읽음'}</span>
                            <span role="cell" className={secondaryTextClassName}>{typeLabels[notification.type]}</span>
                            <span role="cell" className="font-bold wrap-anywhere">{getContent(notification, center?.id)}</span>
                            <span role="cell" className={notification.handle_status === 'TODO' ? 'font-bold text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-brand-primary)]' : secondaryTextClassName}>{getStatusLabel(notification)}</span>
                            <span role="cell" className={secondaryTextClassName}>{formatReceivedTime(notification.created_at)}</span>
                            <span role="cell">
                                <button type="button" onClick={() => open(notification)} disabled={isBusy} className={`h-[32px] px-[14px] ${buttonClassName}`}>{notification.handle_status === 'DELETED' ? '상세 보기' : notification.type === 'OWNER_INQUIRY_RECEIVED' && notification.handle_status === 'DONE' ? '답변 보기' : openLabels[notification.type] ?? '상세 보기'}</button>
                            </span>
                        </div>
                    ))}
                </div>

                {listQuery.isLoading && <Skeleton className="mt-[10px] h-[200px] rounded-[12px]"/>}
                {notifications?.length === 0 && <p className={`mt-[16px] text-center ${secondaryTextClassName}`}>알림이 없어요</p>}
                {listQuery.hasNextPage && <button type="button" onClick={() => listQuery.fetchNextPage()} disabled={listQuery.isFetchingNextPage} className={`mt-[12px] h-[40px] w-full ${buttonClassName}`}>더 보기</button>}
                <p className={`mt-[14px] ${captionClassName} ${secondaryTextClassName}`}>모두 읽음으로 바꿔도 답변이 필요한 문의와 상담은 미처리로 남습니다.</p>
                <button type="button" onClick={onClose} className={`mt-[14px] ${primaryButtonClassName}`}>닫기</button>
            </div>
            {isDeletedOpen && (
                <CenterModal isOpen onClose={() => setIsDeletedOpen(false)} dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy={`${titleId}-deleted`} panelClassName="max-w-[562px] rounded-[24px] bg-[var(--prot-color-surface-default)] p-[26px] dark:bg-[var(--prot-dark-background-main)]">
                    <p id={`${titleId}-deleted`} className={`font-bold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>이미 삭제된 내역입니다</p>
                    <p className={`mt-[6px] ${bodySmallClassName} ${secondaryTextClassName}`}>이 알림에 연결된 내용을 더 이상 볼 수 없습니다.</p>
                    <div className={`mt-[20px] border-t pt-[20px] ${borderColorClassName}`}><button type="button" onClick={() => setIsDeletedOpen(false)} className={`${primaryButtonClassName} ${bodySmallClassName}`}>알림 목록으로</button></div>
                </CenterModal>
            )}
        </CenterModal>
    );
}
