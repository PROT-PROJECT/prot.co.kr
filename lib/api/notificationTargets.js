import notificationsApi from "@/lib/api/notificationsApi";
import trainerNotificationsApi from "@/lib/api/trainer/trainerNotificationsApi";

/*
 * 앱마다 알림 API 와 알림 목록, 요약 쿼리 키 앞부분. 알림 화면(AppNotificationBoard)과 푸시를 연 뒤 읽음(AppPushNotifications)이 같이 쓴다
 * 모두 읽음, 한 건 읽음이 두 키를 무효화한다. 홈 종 아이콘 점(HomeNotificationDot, TrainerHomeDots)도 요약 키를 쓴다
 * 한 키가 다른 키의 앞부분이면 요약을 두 번 받아서 겹치지 않게 둔다
 */
const notificationTargets = {
    user: {api: notificationsApi, listQueryKey: ['notifications'], summaryQueryKey: ['notification-summary']},
    trainer: {api: trainerNotificationsApi, listQueryKey: ['trainer', 'notifications', 'list'], summaryQueryKey: ['trainer', 'notifications', 'summary']},
};
export default notificationTargets;
