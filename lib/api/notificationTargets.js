import notificationsApi from "@/lib/api/notificationsApi";
import trainerNotificationsApi from "@/lib/api/trainer/trainerNotificationsApi";

const notificationTargets = {
    user: {api: notificationsApi, listQueryKey: ['notifications'], summaryQueryKey: ['notification-summary']},
    trainer: {api: trainerNotificationsApi, listQueryKey: ['trainer', 'notifications', 'list'], summaryQueryKey: ['trainer', 'notifications', 'summary']},
};
export default notificationTargets;
