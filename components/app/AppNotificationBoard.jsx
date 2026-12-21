'use client';

import {Suspense} from "react";
import {useInfiniteQuery, useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import useQueryForm from "@/hooks/useQueryForm";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import {NotificationCard, NotificationChipList, NotificationHeader, NotificationListSkeleton, NotificationPastSection, NotificationTodaySection, UpcomingScheduleSection, UpcomingScheduleSkeleton} from "@/components/app/NotificationBoard";
import notificationTargets from "@/lib/api/notificationTargets";
import {BACKGROUND_REQUEST_CONFIG} from "@/lib/util/constants";
import TrainerNotificationCard from "@/components/trainer/TrainerNotificationCard";
import TrainerUpcomingScheduleSection from "@/components/trainer/TrainerUpcomingScheduleSection";
import {FormatNotificationCategory, NotificationCategory} from "@/enums/types";
import {formatElapsedTime, formatMonthDay, formatRelativeDayTime, formatTime, getMonthDayWeekday, getNextPageParam, getTotal, isToday} from "@/lib/util/utils";

const categoryKeys = ['', ...Object.values(NotificationCategory)];

const getCategoryLabel = (categoryKey) => (categoryKey === '' ? '전체' : FormatNotificationCategory[categoryKey]);

const loadingChipCategories = categoryKeys.map(categoryKey => ({key: categoryKey, label: getCategoryLabel(categoryKey)}));

const getChipCategories = (summary) => categoryKeys.map(categoryKey => ({
    key: categoryKey,
    label: getCategoryLabel(categoryKey),
    count: categoryKey === '' ? summary.total_count : summary.category_counts[categoryKey],
}));

export const trainerNotificationSummaryQueryKey = notificationTargets.trainer.summaryQueryKey;

const appConfigs = {
    user: {
        ...notificationTargets.user,
        getUpcomingName: (lesson) => `${lesson.trainer.name} 트레이너`,
        UpcomingSection: UserUpcomingScheduleSection,
        NotificationCard,
    },
    trainer: {
        ...notificationTargets.trainer,
        getUpcomingName: (lesson) => lesson.center_user.name,
        UpcomingSection: TrainerUpcomingScheduleSection,
        NotificationCard: TrainerNotificationCard,
    },
};

function UserUpcomingScheduleSection({upcomingSchedule}) {
    return <UpcomingScheduleSection upcomingSchedule={upcomingSchedule} href="/pt"/>;
}

const toUpcomingSchedule = (lesson, appConfig) => {
    const {month, day} = getMonthDayWeekday(lesson.scheduled_started_at);

    return {
        month: `${month}월`,
        day,
        name: appConfig.getUpcomingName(lesson),
        detail: `${formatRelativeDayTime(lesson.scheduled_started_at)}, ${lesson.center.name}`,
    };
};

const toNotificationCard = (notification) => {
    const isTodayNotification = isToday(notification.created_at);

    return {
        icon: notification.category === NotificationCategory.PT ? 'calendar' : 'bell',
        title: notification.title,
        message: notification.message,
        date: isTodayNotification ? null : formatMonthDay(notification.created_at),
        time: isTodayNotification ? formatElapsedTime(notification.created_at) : formatTime(notification.created_at),
        href: notification.url,
        centerId: notification.center_id,
    };
};

export default function AppNotificationBoard({app, fallbackHref}) {
    const queryClient = useQueryClient();
    const appConfig = appConfigs[app];

    const {mutate: readAll, isPending: isReadAllPending} = useMutation({
        mutationFn: () => appConfig.api.readAll(),
        onSuccess: () => Promise.all([
            queryClient.invalidateQueries({queryKey: appConfig.listQueryKey}),
            queryClient.invalidateQueries({queryKey: appConfig.summaryQueryKey}),
        ]),
    });

    return (
        <div className="pb-[40px]">
            <NotificationHeader fallbackHref={fallbackHref} onReadAll={() => readAll()} isReadAllDisabled={isReadAllPending}/>

            <Suspense fallback={<NotificationContentSkeleton/>}>
                <NotificationContent appConfig={appConfig}/>
            </Suspense>
        </div>
    );
}

const getValidCategory = (category) => (categoryKeys.includes(category) ? category : '');

const hasNotification = (data, predicate) => data.pages.some(page => page.data.some(predicate));

function NotificationContent({appConfig}) {
    const {form, setForm} = useQueryForm({category: ''});
    const category = getValidCategory(form.category);
    const params = {...form, category};

    const {data: summary, isLoading: isSummaryLoading, isError: isSummaryError, isPlaceholderData: isSummaryPlaceholder} = useQuery({
        queryKey: [...appConfig.summaryQueryKey, params],
        queryFn: () => appConfig.api.summary(params, {skipAlert: true}).then(res => res.data.data),
        staleTime: 0,
    });

    const {data, isLoading, isError, isPlaceholderData, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: [...appConfig.listQueryKey, params],
        queryFn: ({pageParam}) => appConfig.api.index({...params, page: pageParam}).then(res => res.data),
        initialPageParam: 1,
        getNextPageParam,
        staleTime: 0,
    });

    const isListPending = isLoading || isSummaryLoading || isPlaceholderData || isSummaryPlaceholder;

    const selectCategory = (categoryKey) => setForm({category: categoryKey});

    return (
        <>
            {isSummaryLoading ? (
                <NotificationChipList categories={loadingChipCategories} selectedKey={category} onSelectCategory={selectCategory} isCountLoading/>
            ) : !isSummaryError && (
                <NotificationChipList categories={getChipCategories(summary)} selectedKey={category} onSelectCategory={selectCategory}/>
            )}

            {isSummaryLoading ? (
                <UpcomingScheduleSkeleton/>
            ) : !isSummaryError && summary.upcoming_lesson !== null && (
                <appConfig.UpcomingSection upcomingSchedule={toUpcomingSchedule(summary.upcoming_lesson, appConfig)} lesson={summary.upcoming_lesson}/>
            )}

            {isListPending ? (
                <NotificationListSkeleton/>
            ) : !isError && !isSummaryError && (
                <NotificationList data={data} todayUnreadCount={summary.today_unread_count} hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage} appConfig={appConfig}/>
            )}
        </>
    );
}

function NotificationList({data, todayUnreadCount, hasNextPage, isFetchingNextPage, fetchNextPage, appConfig}) {
    if (getTotal(data) === 0) {
        return <EmptyNotice className="mt-[27px] px-[20px] text-center">아직 받은 알림이 없어요</EmptyNotice>;
    }

    const hasTodayNotification = hasNotification(data, notification => isToday(notification.created_at));
    const hasPastNotification = hasNotification(data, notification => !isToday(notification.created_at));

    return (
        <>
            {hasTodayNotification && (
                <NotificationTodaySection count={todayUnreadCount}>
                    <InfiniteList data={data} renderer={notification => isToday(notification.created_at) ? <AppNotificationCard key={notification.id} notification={notification} appConfig={appConfig}/> : null}/>
                </NotificationTodaySection>
            )}

            {hasPastNotification && (
                <NotificationPastSection>
                    <InfiniteList data={data} renderer={notification => isToday(notification.created_at) ? null : <AppNotificationCard key={notification.id} notification={notification} appConfig={appConfig}/>}/>
                </NotificationPastSection>
            )}

            <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
        </>
    );
}

function AppNotificationCard({notification, appConfig}) {
    const queryClient = useQueryClient();
    const {mutate: read} = useMutation({
        mutationFn: () => appConfig.api.read(notification.id, {}, BACKGROUND_REQUEST_CONFIG),
        onSuccess: () => Promise.all([
            queryClient.invalidateQueries({queryKey: appConfig.listQueryKey}),
            queryClient.invalidateQueries({queryKey: appConfig.summaryQueryKey}),
        ]),
    });
    const isUnread = notification.read_at === null;

    return <appConfig.NotificationCard notification={toNotificationCard(notification)} isUnread={isUnread} onOpen={isUnread ? () => read() : undefined}/>;
}

function NotificationContentSkeleton() {
    return (
        <>
            <NotificationChipList categories={loadingChipCategories} selectedKey="" onSelectCategory={() => {}} isCountLoading/>
            <UpcomingScheduleSkeleton/>
            <NotificationListSkeleton/>
        </>
    );
}
