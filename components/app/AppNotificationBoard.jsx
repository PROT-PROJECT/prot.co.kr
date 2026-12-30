'use client';

import {Suspense} from "react";
import {useInfiniteQuery, useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import useQueryForm from "@/hooks/useQueryForm";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import UserEmptyState from "@/components/user/UserEmptyState";
import {EmptyNoticeWithLink} from "@/components/app/EmptyNoticeLink";
import {NotificationCard, NotificationChipList, NotificationHeader, NotificationListSkeleton, NotificationPastSection, NotificationTodaySection, UpcomingScheduleSection, UpcomingScheduleSkeleton} from "@/components/app/NotificationBoard";
import notificationTargets from "@/lib/api/notificationTargets";
import {BACKGROUND_REQUEST_CONFIG} from "@/lib/util/constants";
import TrainerNotificationCard from "@/components/trainer/TrainerNotificationCard";
import TrainerUpcomingScheduleSection from "@/components/trainer/TrainerUpcomingScheduleSection";
import {FormatNotificationCategory, NotificationCategory} from "@/enums/types";
import {formatElapsedTime, formatMonthDay, formatRelativeDayTime, formatTime, getMonthDayWeekday, getNextPageParam, getTotal, isToday} from "@/lib/util/utils";

/*
 * 회원앱 알림(15 화면별 API 34)과 트레이너앱 알림(50). 지금 센터로 거르지 않고 모든 센터의 30일 안 알림과 수업을 보여 준다 (15-F7)
 * 두 앱은 Figma 좌표, 색, 컴포넌트가 같아 같은 부품(NotificationBoard 의 머리줄, 칩, 다가오는 일정, 알림 카드)으로 그리고 API, 쿼리 키, 다가오는 일정 줄만 앱마다 다르다 (appConfigs)
 * 목록: GET /api/(trainer/)notifications (category, page) 무한 스크롤. 칩 개수, 오늘 개수, 다가오는 일정: GET /api/(trainer/)notifications/summary (category)
 * 고른 칩은 주소(?category=)의 form({word, category})이고 두 API 에 넘긴다. 칩 "전체" 는 category 가 빈 값이고, NotificationCategory 에 없는 값도 전체로 보고 빈 값으로 보낸다
 * 모두 읽음: PATCH .../read-all 뒤 알림 목록 키와 알림 요약 키(홈 종 아이콘 점도 이 쿼리)를 무효화한다
 * 알림은 다른 화면에 있는 동안에도 생겨서 이 화면에 들어올 때마다 다시 받도록 staleTime 을 0 으로 둔다
 * 알림 카드는 Figma 연결이 없지만, 서버가 준 주소(url)가 있으면 누를 때 푸시를 누를 때와 같은 화면으로 간다 (수업 종료, 수업일지 도착은 그 트레이너 대화, 공지와 이벤트는 그 게시글, 수업 만족도 응답은 회원 만족도. 정해야할것 연동-30)
 *   주소가 없는 알림(url null)은 누르는 동작이 없다. 주소가 있는 읽지 않은 알림은 누르면 그 알림 한 건을 읽음으로 바꾼다 (PATCH .../notifications/{id}/read, 푸시를 열 때와 같다)
 *   트레이너앱은 지금 센터만 여는 화면으로 가는 알림에 서버가 그 화면의 센터(center_id)를 주고, 지금 센터가 아니면 그 센터를 고른 뒤 간다 (정해야할것 트레이너연동-28)
 */
const categoryKeys = ['', ...Object.values(NotificationCategory)];

const getCategoryLabel = (categoryKey) => (categoryKey === '' ? '전체' : FormatNotificationCategory[categoryKey]);

// 개수를 받기 전 칩 (문구만 있다)
const loadingChipCategories = categoryKeys.map(categoryKey => ({key: categoryKey, label: getCategoryLabel(categoryKey)}));

// 칩 개수. 전체는 30일 안 모든 알림 수, 분류 칩은 그 분류의 알림 수다 (분류가 없는 종류는 전체에만 들어간다)
const getChipCategories = (summary) => categoryKeys.map(categoryKey => ({
    key: categoryKey,
    label: getCategoryLabel(categoryKey),
    count: categoryKey === '' ? summary.total_count : summary.category_counts[categoryKey],
}));

// 트레이너 알림 요약 키. 홈 종 아이콘 점(TrainerHomeDots)이 같은 키를 써서 모두 읽음 뒤 점이 사라진다
export const trainerNotificationSummaryQueryKey = notificationTargets.trainer.summaryQueryKey;

/*
 * 앱마다 다른 것
 *   api: 알림 API, listQueryKey: 목록 키 앞부분, summaryQueryKey: 요약 키 앞부분 (notificationTargets. 푸시를 연 뒤 읽음과 같이 쓴다)
 *   getUpcomingName: 다가오는 일정 줄의 이름. 회원앱은 수업 트레이너, 트레이너앱은 수업 회원이다 (Figma 김민수 트레이너, 이지훈)
 *   UpcomingSection: 다가오는 일정 줄 (upcomingSchedule, lesson 을 받는다). 누르면 갈 곳이 앱마다 다르다
 *     트레이너앱은 Figma 연결대로 회원정보로 가고, 다른 센터 수업이면 그 센터를 지금 센터로 고른 뒤 간다 (TrainerUpcomingScheduleSection)
 *     회원앱은 Figma 연결이 없어 같은 다가오는 일정 카드가 맨 위에 있는 마이피티(1:6119, /pt)로 간다 (사용자 지시 11-23)
 *     마이피티 카드는 지금 센터의 예정, 진행 중 수업이고 여기는 모든 센터의 예정 수업이라, 다른 센터 수업이 더 가까우면 두 화면의 수업이 다를 수 있다
 *   NotificationCard: 알림 카드 (notification, isUnread, onOpen 을 받는다). 트레이너앱은 다른 센터 화면으로 가는 알림이면 그 센터를 고른 뒤 간다 (TrainerNotificationCard)
 *     회원앱은 알림을 눌러도 헬스장을 바꾸지 않아 서버가 센터를 주지 않는다 (트레이너연동-28)
 */
const appConfigs = {
    user: {
        ...notificationTargets.user,
        emptyState: <UserEmptyState className="mt-[150px]" title="아직 받은 알림이 없어요" description={'수업 일정과 센터의 새 소식을\n알림으로 받아보세요.'} actionLabel="알림 설정" href="/mypage/notification-settings"/>,
        getUpcomingName: (lesson) => `${lesson.trainer.name} 트레이너`,
        upcomingSeparator: ', ',
        UpcomingSection: UserUpcomingScheduleSection,
        NotificationCard,
    },
    trainer: {
        ...notificationTargets.trainer,
        getUpcomingName: (lesson) => lesson.center_user.name,
        // Figma 알림_트레이너: 오늘 19:00 · 스트롱핏 강남점
        upcomingSeparator: ' · ',
        UpcomingSection: TrainerUpcomingScheduleSection,
        NotificationCard: TrainerNotificationCard,
        emptyState: <EmptyNoticeWithLink notice={<>아직 받은 알림이 없어요.<br/>예약과 메시지 알림을 설정할 수 있어요.</>} href="/trainer/mypage/notification-settings" linkLabel="알림 설정" isCentered className="mt-[200px] px-[20px]"/>,
    },
};

// 회원앱 다가오는 일정 줄. 마이피티로 간다
function UserUpcomingScheduleSection({upcomingSchedule}) {
    return <UpcomingScheduleSection upcomingSchedule={upcomingSchedule} href="/pt"/>;
}

// 다가오는 일정 줄 (5월 / 13, 김민수 트레이너, 오늘 19:00, 스트롱핏 강남점). 수업 시작 시각, 이름(앱마다), 수업 센터로 만든다
// 시각과 센터 사이는 Figma 의 가운뎃점 대신 쉼표로 쓴다 (정해야할것 연동-6 과 같다)
const toUpcomingSchedule = (lesson, appConfig) => {
    const {month, day} = getMonthDayWeekday(lesson.scheduled_started_at);

    return {
        month: `${month}월`,
        day,
        name: appConfig.getUpcomingName(lesson),
        detail: `${formatRelativeDayTime(lesson.scheduled_started_at)}${appConfig.upcomingSeparator}${lesson.center.name}`,
    };
};

// 알림 카드 값. 아이콘은 분류로 고른다 (PT 는 일정, 공지와 이벤트, 분류가 없는 종류는 종. 15 프론트 연동 1)
// 시각은 오늘 받은 알림이면 '10분 전', 지난 날 알림이면 날짜 '5월 14일' 과 시각 '13:58' 이다. 누르면 갈 주소는 서버 url 이다 (없으면 null)
// centerId 는 그 화면을 열기 전에 고를 트레이너 센터(서버 center_id, 없으면 null)다. 트레이너앱 카드만 쓴다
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

// app: 'user' 회원앱 | 'trainer' 트레이너앱 (appConfigs), fallbackHref: 돌아갈 기록이 없을 때 뒤로가기가 가는 주소
export default function AppNotificationBoard({app, fallbackHref}) {
    const queryClient = useQueryClient();
    const appConfig = appConfigs[app];

    // 다시 받기를 기다린 뒤 끝나서, 읽지 않은 점이 사라질 때까지 모두 읽음을 누를 수 없다
    const {mutate: readAll, isPending: isReadAllPending} = useMutation({
        mutationFn: () => appConfig.api.readAll(),
        onSuccess: () => Promise.all([
            queryClient.invalidateQueries({queryKey: appConfig.listQueryKey}),
            queryClient.invalidateQueries({queryKey: appConfig.summaryQueryKey}),
        ]),
    });

    return (
        // 끝까지 스크롤했을 때 마지막 알림 카드가 화면 바닥에 붙지 않게 아래를 40px 비운다 (Figma 는 맨 아래 안내 문구가 이 자리를 차지했다, 사용자 지시 11-23)
        <div className="pb-[40px]">
            <NotificationHeader fallbackHref={fallbackHref} onReadAll={() => readAll()} isReadAllDisabled={isReadAllPending}/>

            {/* 칩 줄부터는 주소(?category=)를 읽는 부분이라 따로 기다린다 */}
            <Suspense fallback={<NotificationContentSkeleton/>}>
                <NotificationContent appConfig={appConfig}/>
            </Suspense>
        </div>
    );
}

// 주소의 분류가 NotificationCategory 에 없으면(직접 고친 주소 ?category=FOO 등) 전체로 본다. 그대로 보내면 서버가 422 로 거절해 칩 줄과 목록이 사라진다
const getValidCategory = (category) => (categoryKeys.includes(category) ? category : '');

// 받은 목록에 조건에 맞는 알림이 있는지 (오늘, 지난 날 묶음을 그릴지)
const hasNotification = (data, predicate) => data.pages.some(page => page.data.some(predicate));

// appConfig: appConfigs 의 그 앱 설정
function NotificationContent({appConfig}) {
    const {form, setForm} = useQueryForm({category: ''});
    const category = getValidCategory(form.category);
    const params = {...form, category};

    // 목록과 거절 조건이 같아 실패 알림은 목록 쪽만 띄운다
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

    // 칩을 바꾸면 요약과 목록이 따로 도착하고 그동안 이전 분류 값(keepPreviousData)이 보인다
    // 칩 개수와 다가오는 일정은 분류와 상관없는 값이라 그대로 두고, 오늘 개수와 카드는 둘 다 새 분류 값이 올 때까지 받기 전 자리로 그린다
    const isListPending = isLoading || isSummaryLoading || isPlaceholderData || isSummaryPlaceholder;

    const selectCategory = (categoryKey) => setForm({category: categoryKey});

    return (
        <>
            {isSummaryLoading ? (
                <NotificationChipList categories={loadingChipCategories} selectedKey={category} onSelectCategory={selectCategory} isCountLoading/>
            ) : !isSummaryError && !(appConfig.emptyState && summary.total_count === 0) && (
                <NotificationChipList categories={getChipCategories(summary)} selectedKey={category} onSelectCategory={selectCategory}/>
            )}

            {/* 예정 수업이 없으면(upcoming_lesson null) 다가오는 일정 묶음을 그리지 않는다 (사용자 지시 11-23) */}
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

// 오늘, 지난 날 묶음. 목록은 받은 시각 역순이라 오늘 알림이 앞에 온다
// 오늘 제목 옆 개수는 불러온 행 수가 아니라 요약의 오늘 읽지 않은 수(today_unread_count)다. Figma 수정본이 이 자리를 '날짜 구분 · 미확인 알림 수'(914:19893)로 이름 붙여 오늘 받은 수(today_count)에서 바꿨다 (15 프론트 연동 1)
// [모두 읽음]을 누르면 요약을 다시 받아 개수가 사라진다
// 묶음 제목은 받은 목록에 그 묶음 알림이 있을 때만 그린다. 오늘 알림이 한 페이지보다 많으면 지난 날 제목은 지난 날 알림이 든 페이지를 받은 뒤 오늘 카드 아래에 나온다
// appConfig: appConfigs 의 그 앱 설정 (알림 카드를 누르면 그 알림을 읽음으로 바꾼다)
function NotificationList({data, todayUnreadCount, hasNextPage, isFetchingNextPage, fetchNextPage, appConfig}) {
    if (getTotal(data) === 0) {
        return appConfig.emptyState ?? <EmptyNotice className="mt-[27px] px-[20px] text-center">아직 받은 알림이 없어요</EmptyNotice>;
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

// 읽지 않은 알림(read_at null)에 점을 그린다
// 읽지 않은 알림의 링크 카드를 누르면 그 알림을 읽음으로 바꾸고 목록과 요약(오늘 개수, 홈 종 아이콘 점)을 다시 받는다 (푸시를 열 때와 같다, AppPushNotifications)
// 카드는 바로 그 화면으로 가서, 화면을 옮긴 뒤에도 끝까지 보내고 실패해도 알림을 띄우지 않는다 (useMutation 의 onSuccess 는 화면을 옮겨도 불린다)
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

// 주소를 읽기 전 자리 (칩 개수, 다가오는 일정, 알림 목록)
function NotificationContentSkeleton() {
    return (
        <>
            <NotificationChipList categories={loadingChipCategories} selectedKey="" onSelectCategory={() => {}} isCountLoading/>
            <UpcomingScheduleSkeleton/>
            <NotificationListSkeleton/>
        </>
    );
}
