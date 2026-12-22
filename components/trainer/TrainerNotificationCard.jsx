'use client';

import {NotificationCard} from "@/components/app/NotificationBoard";
import useOpenInTrainerCenter from "@/hooks/useOpenInTrainerCenter";

/*
 * 트레이너앱 알림 카드. 누르면 서버가 준 주소(url)로 간다 (푸시와 같다)
 * 그 화면이 지금 센터만 여는 화면(회원 상세, 지난 수업 기록, 게시글, 수업 예약 승인)이면 서버가 그 화면의 센터(center_id)를 같이 준다
 *   지금 센터가 아닌 센터의 알림이면 그 센터를 지금 센터로 고른 뒤 간다 (정해야할것 확정된 것 트레이너연동-28, 알림 화면 다가오는 일정 줄과 같다)
 */
// notification: 카드 값 (AppNotificationBoard 의 toNotificationCard. centerId 는 서버 center_id), isUnread, onOpen: NotificationCard 와 같다
export default function TrainerNotificationCard({notification, isUnread, onOpen}) {
    const {handleLinkClick} = useOpenInTrainerCenter();

    const handleOpen = (event) => {
        onOpen?.();
        handleLinkClick(event, notification.href, notification.centerId);
    };

    return <NotificationCard notification={notification} isUnread={isUnread} onOpen={handleOpen}/>;
}
