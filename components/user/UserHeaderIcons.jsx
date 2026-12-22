import HeaderIcons from "@/components/app/HeaderIcons";
import HomeMessageDot from "@/components/user/HomeMessageDot";
import HomeNotificationDot from "@/components/user/HomeNotificationDot";

// 회원앱 홈과 마이의 오른쪽 위 메시지, 알림 아이콘
export default function UserHeaderIcons() {
    return <HeaderIcons messagesHref="/messages" notificationsHref="/notifications" MessageDot={HomeMessageDot} NotificationDot={HomeNotificationDot}/>;
}
