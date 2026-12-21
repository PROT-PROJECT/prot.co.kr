'use client';

import {NotificationCard} from "@/components/app/NotificationBoard";
import useOpenInTrainerCenter from "@/hooks/useOpenInTrainerCenter";

export default function TrainerNotificationCard({notification, isUnread, onOpen}) {
    const {handleLinkClick} = useOpenInTrainerCenter();

    const handleOpen = (event) => {
        onOpen?.();
        handleLinkClick(event, notification.href, notification.centerId);
    };

    return <NotificationCard notification={notification} isUnread={isUnread} onOpen={handleOpen}/>;
}
