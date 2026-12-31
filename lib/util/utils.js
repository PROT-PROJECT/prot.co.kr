import {QueryClient} from "@tanstack/react-query";
import Regex from "@/lib/util/regex";
import {showAlert} from "@/lib/util/dialog";
import {ConversationType, FormatBodyPart, FormatMemberTitle, FormatMessageType, FormatPaymentMethod, FormatPtCancelPolicy, FormatTrainerLessonNoticeType, FormatWeekday, MemberTitle, MessageType, PaymentMethod, PtCancelPolicy, Weekday} from "@/enums/types";
import {UserStatus} from "@/enums/statuses";
import {AUTH_GUARDS, CENTER_APP_STAT_MIN_MEMBER_COUNT, CENTER_SELECT_PATH, CHECK_IN_CODE_PARAM, CHECK_IN_PATH, EDITOR_TEXT_COLORS, EMPTY_CELL_LABEL} from "@/lib/util/constants";

export const getQueryClient = () => new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 60 * 1000,
        }
    }
});

export const chunkArray = (arr, size) => {
    const chunks = [];
    for (let i = 0; i < arr.length; i += size) {
        chunks.push(arr.slice(i, i + size));
    }
    return chunks;
};

export const sortByEnumOrder = (selectedValues, orderedValues) => orderedValues.filter(orderedValue => selectedValues.includes(orderedValue));

export const toggleEnumValue = (selectedValues, value, orderedValues) => sortByEnumOrder(
    selectedValues.includes(value) ? selectedValues.filter(selectedValue => selectedValue !== value) : [...selectedValues, value],
    orderedValues,
);

export const initialState = {
    data: [],
    meta: {
        current_page: 1,
        last_page: 1,
        total: 0,
    }
};

export const sleep = (ms) => {
    return new Promise(resolve => {
        setTimeout(resolve, ms);
    });
};
export const getNextPageParam = (data) => {
    const meta = data?.meta;
    if(!meta){
        return undefined;
    }
    if (meta.current_page < meta.last_page) {
        return meta.current_page + 1;
    }
    return undefined;
};

export const getTotal = (data) => data.pages[0].meta.total;

export const findFirstInPages = (data, predicate) => {
    for (const page of data.pages) {
        const found = page.data.find(predicate);
        if (found !== undefined) return found;
    }
    return undefined;
};

export const copyToClipboard = async (text) => {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch (err) {
        console.error('클립보드 복사 실패:', err);
        return false;
    }
};

export const shareCurrentUrl = async () => {
    const url = window.location.href;
    const success = await copyToClipboard(url);
    if (success) {
        showAlert({title: '링크가 클립보드에 복사되었습니다.'});
    }
};

export const isHttpUrl = (value) => {
    try {
        return ['http:', 'https:'].includes(new URL(value).protocol);
    } catch {
        return false;
    }
};

export const normalizeLinkUrl = (value) => {
    if (value === '' || /^[a-z][a-z\d+.-]*:(?!\d)/i.test(value)) return value;
    return `https://${value}`;
};

export const toFallbackLinkPreview = (url) => ({url, domain: new URL(url).hostname.replace(/^www\./, ''), title: null, site_name: null, image_url: null, is_youtube: 0});

export const getSafeRedirectPath = (redirectUrl, defaultPath = '/') => {
    if (!redirectUrl) return defaultPath;
    try {
        const url = new URL(redirectUrl, window.location.origin);
        const path = url.pathname + url.search + url.hash;
        // 이 사이트 안의 경로만 돌려준다
        return url.origin === window.location.origin && !path.startsWith('//') ? path : defaultPath;
    } catch {
        return defaultPath;
    }
};

export const getLoginPath = () => {
    const { pathname, search } = window.location;
    const { loginPath } = AUTH_GUARDS.api;
    const isLoginFlow = ['/sign-in', '/sign-up'].some(path => pathname.startsWith(path));
    const returnPath = isLoginFlow ? new URLSearchParams(search).get('redirect') : pathname + search;

    return returnPath ? `${loginPath}?redirect=${encodeURIComponent(returnPath)}` : loginPath;
};

export const getTokenPayload = (token) => {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(payload));
};

export const getSignedInPath = (user, homePath = AUTH_GUARDS.api.homePath) => (user.center_id ? homePath : CENTER_SELECT_PATH);

export const isNumeric = (value) => {
    if (!value) return false;
    return /^\d+$/.test(String(value));
};

export const limitString = (input, limit) => input.substring(0, limit);

export const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const KST_DATE_TIME_FORMAT = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
});

const getKstDateParts = (date) => {
    const localMatch = typeof date === 'string' ? date.match(Regex.LOCAL_DATE_TEXT) : null;
    if (localMatch) {
        const [, year, month, day, hour = '00', minute = '00'] = localMatch;
        return {year, month: month.padStart(2, '0'), day: day.padStart(2, '0'), hour: hour.padStart(2, '0'), minute};
    }

    const dateObject = new Date(date);

    if (Number.isNaN(dateObject.getTime())) {
        return {year: NaN, month: NaN, day: NaN, hour: NaN, minute: NaN};
    }

    return Object.fromEntries(KST_DATE_TIME_FORMAT.formatToParts(dateObject).map(part => [part.type, part.value]));
};

export const formatDate = (date, delimiter = '-') => {
    const {year, month, day} = getKstDateParts(date);

    return `${year}${delimiter}${month}${delimiter}${day}`;
};
export const formatDateRange = (startDate, endDate, delimiter = '-') => `${formatDate(startDate, delimiter)} ~ ${formatDate(endDate, delimiter)}`;
export const formatDateTime = (date, delimiter = '-') => {
    const {year, month, day, hour, minute} = getKstDateParts(date);

    return `${year}${delimiter}${month}${delimiter}${day} ${hour}:${minute}`;
};

export const getKstYear = (date) => Number(getKstDateParts(date).year);

export const formatPackedDateTime = (string) => {
    const year = string.substring(0, 4);
    const month = string.substring(4, 6);
    const day = string.substring(6, 8);
    const hour = string.substring(8, 10) || '00';
    const minute = string.substring(10, 12) || '00';
    const second = string.substring(12, 14) || '00';
    return formatDateTime(`${year}-${month}-${day} ${hour}:${minute}:${second}`);
};

export const getNameInitial = (name) => name.charAt(0);

const COMPOUND_SURNAMES = ['남궁', '황보', '제갈', '사공', '선우', '서문', '독고', '동방'];

export const getGivenNameInitial = (name) => {
    if (!Regex.HANGUL_NAME.test(name) || name.length === 1) return name.charAt(0);

    const hasCompoundSurname = name.length >= 3 && COMPOUND_SURNAMES.includes(name.slice(0, 2));

    return name.charAt(hasCompoundSurname ? 2 : 1);
};

export const formatCareerYears = (careerYears) => `${careerYears}년차`;

export const findCurrentCenterTrainer = (centers) => centers.find(centerTrainer => centerTrainer.is_current === 1);

export const getTrainerCredentials = (trainer) => [
    ...trainer.trainer_profile.certificates.map(certificate => ({
        id: `certificate-${certificate.id}`,
        title: certificate.name,
        period: String(certificate.acquired_year),
        isCurrentCenter: false,
        isVerified: certificate.verified_at !== null,
    })),
    ...trainer.centers.map(centerTrainer => ({
        id: `center-${centerTrainer.id}`,
        title: centerTrainer.center.name,
        period: `${centerTrainer.joined_on.slice(0, 4)} - 현재`,
        isCurrentCenter: centerTrainer.is_current === 1,
        isVerified: false,
    })),
];

export const formatHour = (hour) => `${String(hour).padStart(2, '0')}:00`;

const WEEKDAY_LETTERS = ['일', '월', '화', '수', '목', '금', '토'];

export const getMonthDayWeekday = (date) => {
    const {year, month, day} = getKstDateParts(date);
    const weekdayIndex = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day))).getUTCDay();

    return {month: Number(month), day: Number(day), weekday: WEEKDAY_LETTERS[weekdayIndex]};
};

export const formatMonthDay = (date) => {
    const {month, day} = getMonthDayWeekday(date);

    return `${month}월 ${day}일`;
};

export const formatKoreanDate = (date) => {
    const {year, month, day} = getKstDateParts(date);

    return `${year}년 ${Number(month)}월 ${Number(day)}일`;
};

export const formatMonthDayOrFullDate = (date) => (
    getKstDateParts(date).year === getKstDateParts(new Date()).year ? formatMonthDay(date) : formatKoreanDate(date)
);

export const formatMonthDayWeekday = (date) => {
    const {month, day, weekday} = getMonthDayWeekday(date);

    return `${month}월 ${day}일 (${weekday})`;
};

export const formatTime = (date) => {
    const {hour, minute} = getKstDateParts(date);

    return `${hour}:${minute}`;
};

const DAY_MILLISECONDS = 24 * 60 * 60 * 1000;

const getKstDayNumber = (date) => {
    const {year, month, day} = getKstDateParts(date);

    return Date.UTC(Number(year), Number(month) - 1, Number(day)) / DAY_MILLISECONDS;
};

const WEEKDAY_LABEL_DAYS = 7;

export const formatPastDayTime = (date) => {
    const dayOffset = getKstDayNumber(new Date()) - getKstDayNumber(date);
    const {year, month, day, hour, minute} = getKstDateParts(date);
    const time = `${Number(hour)}:${minute}`;

    if (dayOffset === 0) return `오늘 ${time}`;
    if (dayOffset === 1) return `어제 ${time}`;

    const monthDay = `${Number(month)}.${Number(day)}`;
    return year === getKstDateParts(new Date()).year ? `${monthDay} ${time}` : `${year}.${monthDay} ${time}`;
};

export const formatRelativeDayTime = (date) => {
    const dayOffset = getKstDayNumber(date) - getKstDayNumber(new Date());
    const time = formatTime(date);

    if (dayOffset === 0) return `오늘 ${time}`;
    if (dayOffset === 1) return `내일 ${time}`;
    if (dayOffset > 1 && dayOffset < WEEKDAY_LABEL_DAYS) return `${getMonthDayWeekday(date).weekday} ${time}`;

    return `${formatMonthDay(date)} ${time}`;
};

export const formatRelativeDate = (date) => {
    const days = getKstDayNumber(new Date()) - getKstDayNumber(date);

    if (days < 1) return '오늘';
    if (days < 7) return `${days}일 전`;
    if (days < 30) return `${Math.floor(days / 7)}주 전`;
    if (days < 365) return `${Math.floor(days / 30)}개월 전`;

    return `${Math.floor(days / 365)}년 전`;
};

export const isToday = (date) => getKstDayNumber(date) === getKstDayNumber(new Date());

const MINUTE_MILLISECONDS = 60 * 1000;

const getKstMinuteNumber = (date) => {
    const {year, month, day, hour, minute} = getKstDateParts(date);

    return Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute)) / MINUTE_MILLISECONDS;
};

export const formatElapsedTime = (date) => {
    const minutes = getKstMinuteNumber(new Date()) - getKstMinuteNumber(date);

    if (minutes < 1) return '방금 전';
    if (minutes < 60) return `${minutes}분 전`;

    return `${Math.floor(minutes / 60)}시간 전`;
};

export const getInquiryAuthorName = (inquiry) => (inquiry.center_user === null ? '익명' : inquiry.center_user.name);

export const formatReceivedTime = (date) => {
    const days = getKstDayNumber(new Date()) - getKstDayNumber(date);

    if (days < 1) return formatElapsedTime(date);
    if (days === 1) return '어제';

    return `${days}일 전`;
};

export const formatLastVisit = (date) => {
    const days = getKstDayNumber(new Date()) - getKstDayNumber(date);

    if (days < 1) return `오늘 ${formatTime(date)}`;
    if (days === 1) return `어제 ${formatTime(date)}`;

    return `${days}일 전`;
};

export const formatListCountLabel = (meta, unit) => (meta.total === 0 ? `0 / 0 ${unit}` : `${meta.from} - ${meta.to} / ${meta.total} ${unit}`);

export const formatAppStatMemberCount = count => (count === null ? `${CENTER_APP_STAT_MIN_MEMBER_COUNT}명 미만` : `${formatNumber(count)}명`);

export const formatLabeledCounts = entries => entries.map(([label, count]) => `${label} ${formatNumber(count)}`).join(', ');

export const getChangeRate = (current, previous) => {
    if (previous === 0) return null;
    const rate = (current - previous) / previous * 100;

    return Math.sign(rate) * Math.round(Math.abs(rate) * 10) / 10;
};

export const editorHtmlToText = (html) => html
    .replace(/<p><br\s*\/?><\/p>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|h[1-6]|li)>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\n$/, '');

export const hasEditorContent = (html) => editorHtmlToText(html).trim() !== '' || /<(img|iframe|video)\b/i.test(html);

export const getChangeSign = (change) => {
    if (change > 0) return '+';
    if (change < 0) return '−';
    return '';
};

export const formatChangeRate = (rate) => `${getChangeSign(rate)}${Math.abs(rate)}%`;

export const formatMonthDayTime = (date) => `${formatMonthDayOrFullDate(date)} ${formatTime(date)}`;

export const formatSameDayEndTime = (startedAt, endedAt) => (formatDate(endedAt) === formatDate(startedAt) ? formatTime(endedAt) : '24:00');

export const formatActualEndTime = (startedAt, endedAt) => (formatDate(endedAt) !== formatDate(startedAt) && formatTime(endedAt) === '00:00' ? '24:00' : formatTime(endedAt));

export const formatElapsedDays = (date) => {
    const hours = Math.floor((getKstMinuteNumber(new Date()) - getKstMinuteNumber(date)) / 60);

    return hours < 24 ? formatElapsedTime(date) : `${Math.floor(hours / 24)}일 전`;
};

export const formatSlashMonthDay = (date) => {
    const {month, day} = getMonthDayWeekday(date);

    return `${month}/${day}`;
};

export const getMinutesUntil = (date) => getKstMinuteNumber(date) - getKstMinuteNumber(new Date());

export const getMinutesBetween = (startedAt, endedAt) => getKstMinuteNumber(endedAt) - getKstMinuteNumber(startedAt);

export const getLessonBodyPartLabel = (lesson) => (lesson.journal !== null && lesson.journal.body_part !== null ? FormatBodyPart[lesson.journal.body_part] : null);

export const formatLessonTitle = (lesson, separator) => [`${lesson.round}회차`, getLessonBodyPartLabel(lesson)].filter(Boolean).join(separator);

export const formatLessonSummary = (lesson, separator) => {
    const date = formatMonthDay(lesson.scheduled_started_at);

    return lesson.journal === null ? date : `${date}${separator}총 ${lesson.journal.total_volume.toLocaleString()} kg`;
};

export const getTrainerUserDetail = (trainerUser, separator) => {
    if (trainerUser.status === UserStatus.EXPIRED) return `만료${separator}재등록 권유`;

    return trainerUser.last_activity_at === null ? '' : formatPastDayTime(trainerUser.last_activity_at);
};

export const formatRemainingTime = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

export const formatElapsedClock = (totalSeconds) => {
    const [hours, minutes, seconds] = getClockParts(totalSeconds);

    return hours === '00' ? `${minutes}:${seconds}` : `${Number(hours)}:${minutes}:${seconds}`;
};

export const getClockParts = (totalSeconds) => (
    [Math.floor(totalSeconds / 3600), Math.floor(totalSeconds % 3600 / 60), totalSeconds % 60].map(part => String(part).padStart(2, '0'))
);

export const formatClockTime = (totalSeconds) => getClockParts(totalSeconds).join(':');

export const formatWorkoutWeight = (weight) => (weight === 0 ? '맨몸' : `${weight}kg`);

export const toDraftRecordMap = (draftExercises, exercises) => {
    const exerciseIds = new Set(exercises.map(exercise => exercise.id));
    return Object.fromEntries(draftExercises
        .filter(draftExercise => exerciseIds.has(draftExercise.id) && draftExercise.weight !== undefined)
        .map(draftExercise => [draftExercise.id, {weight: draftExercise.weight, reps: draftExercise.reps}]));
};

export const findPreviousSet = (routineSets, currentRoutineSet, getRecordedSet) => {
    const previousRecordedSets = routineSets
        .filter(routineSet => routineSet.order < currentRoutineSet.order && getRecordedSet(routineSet) !== undefined)
        .sort((first, second) => second.order - first.order);
    if (previousRecordedSets.length === 0) return null;

    const {weight, reps} = getRecordedSet(previousRecordedSets[0]);
    return {weight, reps};
};

export const formatHourMinutes = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const restMinutes = minutes % 60;
    if (hours === 0) return `${restMinutes}분`;

    return restMinutes === 0 ? `${hours}시간` : `${hours}시간 ${restMinutes}분`;
};

export const formatTwelveHourTime = (date) => {
    const {hour, minute} = getKstDateParts(date);

    return `${Number(hour) % 12 || 12}:${minute}`;
};

export const formatMeridiemTime = (date) => {
    const {hour} = getKstDateParts(date);

    return `${Number(hour) < 12 ? '오전' : '오후'} ${formatTwelveHourTime(date)}`;
};

export const formatMeridiemHourMinute = (date) => {
    const {hour, minute} = getKstDateParts(date);
    const hourLabel = `${Number(hour) < 12 ? '오전' : '오후'} ${Number(hour) % 12 || 12}시`;

    return minute === '00' ? hourLabel : `${hourLabel} ${Number(minute)}분`;
};

// '5월 14일 목요일 오후 7시'
export const formatMonthDayFullWeekdayMeridiem = (date) => {
    const {month, day, weekday} = getMonthDayWeekday(date);

    return `${month}월 ${day}일 ${weekday}요일 ${formatMeridiemHourMinute(date)}`;
};

export const formatCancelPolicy = (cancelPolicy, cancelHours) => (
    cancelPolicy === PtCancelPolicy.HOURS_BEFORE ? `수업 시작 ${cancelHours}시간 전까지` : FormatPtCancelPolicy[cancelPolicy]
);

export const getCancelDeadlineChunks = (deadline, cancelPolicy) => {
    const dateLabel = formatMonthDayWeekday(deadline);
    const timeLabel = formatMeridiemHourMinute(deadline);

    return cancelPolicy === PtCancelPolicy.BEFORE_START ? [dateLabel, timeLabel, '수업 시작 전까지'] : [dateLabel, `${timeLabel}까지`];
};

export const formatCancelDeadline = (deadline, cancelPolicy) => getCancelDeadlineChunks(deadline, cancelPolicy).join(' ');

export const formatMessageListTime = (date) => {
    const now = new Date();
    const today = getKstDateParts(now);
    const yesterday = new Date(Date.UTC(Number(today.year), Number(today.month) - 1, Number(today.day) - 1)).toISOString().slice(0, 10);
    const messageDate = formatDate(date);

    if (messageDate === formatDate(now)) return formatMeridiemTime(date);
    if (messageDate === yesterday) return '어제';
    if (getKstDateParts(date).year === today.year) return formatMonthDay(date);

    return formatDate(date, '.');
};

export const countDaysBetween = (startDate, endDate) => getKstDayNumber(endDate) - getKstDayNumber(startDate);

export const getYearMonth = (date) => formatDate(date).slice(0, 7);

export const addMonths = (yearMonth, offset) => {
    const [year, month] = yearMonth.split('-').map(Number);

    return new Date(Date.UTC(year, month - 1 + offset, 1)).toISOString().slice(0, 7);
};

export const formatYearMonth = (yearMonth) => {
    const [year, month] = yearMonth.split('-').map(Number);

    return `${year}년 ${month}월`;
};

export const getCalendarDays = (yearMonth) => {
    const [year, month] = yearMonth.split('-').map(Number);
    const firstWeekdayIndex = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
    const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();

    return [
        ...Array.from({length: firstWeekdayIndex}, () => null),
        ...Array.from({length: lastDay}, (_, index) => ({date: `${yearMonth}-${String(index + 1).padStart(2, '0')}`, day: index + 1})),
    ];
};

export const formatRemainingCheckIns = (goalTitle, remainingCheckIns) => {
    if (goalTitle === null) return null;
    if (goalTitle === MemberTitle.NOVICE) {
        return remainingCheckIns === 1 ? '한 번만 더 오면 헬린이 탈출이에요!' : `헬린이 탈출까지 ${remainingCheckIns}번 남았어요.`;
    }

    const goalLabel = `'${FormatMemberTitle[goalTitle]}'까지`;
    return remainingCheckIns <= 5 ? `${goalLabel} ${remainingCheckIns}번 남았어요.` : `${goalLabel} 약 ${remainingCheckIns}번`;
};

export const isRemainingCheckInsGauge = (goalTitle, remainingCheckIns) => goalTitle !== null && goalTitle !== MemberTitle.NOVICE && remainingCheckIns >= 6;

export const formatAllTitlesEarned = (titleCount) => `${FormatMemberTitle[MemberTitle.HELLCHANG]} ${titleCount}/${titleCount}개, 모든 칭호 획득`;

export const formatPoint = (point) => `${point.toLocaleString()} P`;

export const formatMinPaymentCondition = (amount) => `${formatNumber(amount)}원 이상 결제 시`;

export const formatCouponCondition = (coupon) => (coupon.min_payment_amount === 0
    ? coupon.target_label
    : `${coupon.target_label} / ${formatMinPaymentCondition(coupon.min_payment_amount)}`);

export const formatSignedPoint = (point) => `${point > 0 ? '+' : ''}${point.toLocaleString()} P`;

export const formatRewardAmounts = (point, xp, separator = ', ') => {
    const amounts = [];
    if (point > 0) amounts.push(formatSignedPoint(point));
    if (xp > 0) amounts.push(`+${formatNumber(xp)} XP`);

    return amounts.length === 0 ? null : amounts.join(separator);
};

export const createRequestKey = () => (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

export const getNumberCopula = (number) => ([2, 4, 5, 9].includes(number % 10) ? '예요' : '이에요');

export const getNextXpTitleProgress = (growth) => growth.next_xp_title === null ? null : {
    remainingXp: growth.next_xp_title_xp - growth.xp,
    percent: growth.xp / growth.next_xp_title_xp * 100,
};

export const formatWorkoutDuration = (totalSeconds) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor(totalSeconds % 3600 / 60);
    const seconds = totalSeconds % 60;

    return hours === 0 ? `${minutes}분 ${seconds}초` : `${hours}시간 ${minutes}분 ${seconds}초`;
};

export const formatCheckInTimeRange = (checkIn) => `${formatTime(checkIn.checked_in_at)} - ${formatTime(checkIn.checked_out_at)}`;

export const getUserConversationPartner = (conversation) => (conversation.type === ConversationType.OWNER_USER ? conversation.owner : conversation.trainer);

export const formatUserConversationName = (conversation) => {
    const title = conversation.type === ConversationType.OWNER_USER ? '대표' : '트레이너';

    return `${getUserConversationPartner(conversation).name} ${title}`;
};

export const formatTrainerConversationName = (conversation) => (
    conversation.type === ConversationType.OWNER_TRAINER ? `${conversation.owner.name} 대표` : conversation.center_user.name
);

export const formatMessagePreview = (message) => (message.type === MessageType.TEXT ? message.body : FormatMessageType[message.type]);

export const formatTrainerMessagePreview = (message) => FormatTrainerLessonNoticeType[message.type] ?? formatMessagePreview(message);

export const splitByKeyword = (text, keyword) => {
    const index = keyword ? text.indexOf(keyword) : -1;
    if (index === -1) return {before: text, match: '', after: ''};
    return {
        before: text.slice(0, index),
        match: text.slice(index, index + keyword.length),
        after: text.slice(index + keyword.length),
    };
};

export const formatNumber = (number) => {
  if (!number) return '0';
  return parseInt(number).toLocaleString();
};

export const sanitizeContact = (input) => limitString(extractNumber(input), 11);

export const sanitizeResidentRegistrationNumber = (input) => limitString(extractNumber(input), 13);

export const sanitizeBusinessNumber = (input) => limitString(extractNumber(input), 10);

export const extractNumber = (value) => {
    return String(value).replace(/[^0-9]/g, '');
};

const formatBusinessNumber = (value) => {
    let numbers = extractNumber(value);
    numbers = numbers.slice(0, 10);
    return numbers.replace(/(\d{3})(\d{2})(\d{4})/, '$1-$2-$3');
};

export const addHyphen = (value, isBusinessNumber = false) => {
    if (!isNumeric(value)) {
        return value;
    }

    if (isBusinessNumber) {
        return formatBusinessNumber(value);
    }

    let numbers = extractNumber(value);
    numbers = numbers.slice(0, 11);

    if (numbers.startsWith('02')) {
        if (numbers.length === 10) {
            return numbers.replace(/(\d{2})(\d{4})(\d{4})/, '$1-$2-$3');
        } else if (numbers.length === 9) {
            return numbers.replace(/(\d{2})(\d{3})(\d{4})/, '$1-$2-$3');
        }
        return value;
    }

    if (numbers.length === 8 && numbers.startsWith('1')) {
        return numbers.replace(/(\d{4})(\d{4})/, '$1-$2');
    }

    if (numbers.length === 11) {
        return numbers.replace(/(\d{3})(\d{4})(\d{4})/, '$1-$2-$3');
    } else if (numbers.length === 10) {
        return numbers.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3');
    }

    return value;
};
export const formatBirthDate = (input) => {
    const numbers = extractNumber(input).substring(0, 8);
    if (numbers.length <= 4) return numbers;
    if (numbers.length <= 6) return numbers.replace(/(\d{4})(\d{1,2})/, '$1-$2');
    return numbers.replace(/(\d{4})(\d{2})(\d{1,2})/, '$1-$2-$3');
};

const digitDirectionParticles = ['으로', '로', '로', '으로', '로', '로', '으로', '로', '로', '로'];

export const getObjectParticle = (word) => {
    const syllableIndex = word.slice(-1).charCodeAt(0) - 0xac00;
    if (!(syllableIndex >= 0 && syllableIndex <= 11171)) return '을(를)';
    return syllableIndex % 28 === 0 ? '를' : '을';
};

export const getDirectionParticle = (word) => {
    const lastCharacter = word.replace(/[\s.,!?()[\]{}'"-]+$/, '').slice(-1);
    if (/[0-9]/.test(lastCharacter)) return digitDirectionParticles[Number(lastCharacter)];
    const syllableIndex = lastCharacter.charCodeAt(0) - 0xac00;
    if (!(syllableIndex >= 0 && syllableIndex <= 11171)) return '(으)로';
    const finalConsonantIndex = syllableIndex % 28;
    return finalConsonantIndex === 0 || finalConsonantIndex === 8 ? '로' : '으로';
};

export const formatHourRange = (hour) => `${hour.start_time} - ${hour.end_time}`;

export const formatScheduledTime = (item) => `${formatDateTime(item.scheduled_started_at, '.')} - ${formatTime(item.scheduled_ended_at)}`;

export const formatNullableDateTime = (date) => (date === null ? EMPTY_CELL_LABEL : formatDateTime(date, '.'));

export const formatNullableContact = (contact) => (contact === null ? EMPTY_CELL_LABEL : addHyphen(contact));

export const toSelectOptions = (values, labels) => values.map(value => ({value, label: labels[value]}));

export const formatCenterUserWithContact = (centerUser) => `${centerUser.name} (${addHyphen(centerUser.contact)})`;

export const formatNullableMinutes = (minutes) => (minutes === null ? EMPTY_CELL_LABEL : formatHourMinutes(minutes));

export const formatMarketingAgreement = (account) => (account.marketing_agreed_at ? '동의' : '미동의');

export const formatTodayHour = (todayHour, openPrefix = '') => (todayHour.is_closed ? '오늘 휴무' : `${openPrefix}${formatHourRange(todayHour)}`);

export const formatClosedDays = (hours) => {
    const closedDays = hours.filter(hour => hour.is_closed).map(hour => FormatWeekday[hour.day]);
    return closedDays.length ? `${closedDays.join(', ')} 휴무` : '휴무 없음';
};

const weekdaysFromSunday = [Weekday.SUN, Weekday.MON, Weekday.TUE, Weekday.WED, Weekday.THU, Weekday.FRI, Weekday.SAT];
export const getTodayWeekday = () => {
    const {year, month, day} = getKstDateParts(new Date());

    return weekdaysFromSunday[new Date(Date.UTC(Number(year), Number(month) - 1, Number(day))).getUTCDay()];
};

const formatDayGroup = (days) => {
    const dayGroup = days.join();
    if (dayGroup === [Weekday.MON, Weekday.TUE, Weekday.WED, Weekday.THU, Weekday.FRI].join()) return '평일';
    if (dayGroup === [Weekday.SAT, Weekday.SUN].join()) return '주말';
    if (days.length === 7) return '매일';

    const firstDay = FormatWeekday[days[0]].charAt(0);
    return days.length === 1 ? firstDay : `${firstDay}~${FormatWeekday[days[days.length - 1]].charAt(0)}`;
};

export const formatWeeklyHours = (hours) => {
    const dayGroups = [];

    Object.values(Weekday).filter(day => day !== Weekday.HOLIDAY).forEach(day => {
        const hour = hours.find(row => row.day === day);
        const lastGroup = dayGroups[dayGroups.length - 1];
        const isSameHour = lastGroup
            && lastGroup.hour.is_closed === hour.is_closed
            && lastGroup.hour.start_time === hour.start_time
            && lastGroup.hour.end_time === hour.end_time;

        if (isSameHour) {
            lastGroup.days.push(day);
            return;
        }
        dayGroups.push({hour, days: [day]});
    });

    return dayGroups
        .filter(dayGroup => !dayGroup.hour.is_closed)
        .map(dayGroup => `${formatDayGroup(dayGroup.days)} ${formatHourRange(dayGroup.hour)}`)
        .join(', ');
};

export const getCenterInfoRows = (center) => {
    const consultationText = center.consultation_hours === null ? null : formatWeeklyHours(center.consultation_hours);

    return [
        {key: 'address', title: center.address, description: null},
        {
            key: 'hours',
            title: formatTodayHour(center.today_hour),
            description: formatClosedDays(center.hours),
        },
        center.contact && {key: 'phone', title: addHyphen(center.contact), description: consultationText && `${consultationText} 상담 가능`},
    ].filter(Boolean);
};

export const formatTimeText = (text) => {
    const digits = text.replace(/\D/g, '').slice(0, 4);
    return digits.length > 2 ? `${digits.slice(0, 2)}:${digits.slice(2)}` : digits;
};

export const getMinutesOfDay = (time) => {
    const [hour, minute] = time.split(':').map(Number);

    return hour * 60 + minute;
};

export const formatMinutesOfDay = (minutes) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

export const addDays = (date, offset) => {
    const [year, month, day] = date.split('-').map(Number);

    return new Date(Date.UTC(year, month - 1, day + offset)).toISOString().slice(0, 10);
};

export const isDateText = (text) => Regex.DATE.test(text) && addDays(text, 0) === text;

export const getWeekStartDate = (date) => {
    const [year, month, day] = date.split('-').map(Number);
    const weekdayIndex = new Date(Date.UTC(year, month - 1, day)).getUTCDay();

    return addDays(date, -((weekdayIndex + 6) % 7));
};

export const formatWon = (amount) => `₩${amount.toLocaleString()}`;

export const formatPaymentMethod = (payment) => {
    if (payment.method !== PaymentMethod.CARD) return FormatPaymentMethod[payment.method];

    return `${FormatPaymentMethod[PaymentMethod.CARD]} ${payment.installment_months > 0 ? `${payment.installment_months}개월` : '일시불'}`;
};

export const formatPtProductPrice = (price) => (price === 0 ? '무료' : `${formatNumber(price)}원`);

export const getScheduleSelection = (days, selectedDate, selectedTime) => {
    const selectedDay = days.find(day => day.date === selectedDate && day.slots.length > 0);
    const times = selectedDay ? selectedDay.slots : [];
    const availableTime = times.includes(selectedTime) ? selectedTime : null;

    return {selectedDay, times, availableTime, hasSchedule: selectedDay !== undefined && availableTime !== null};
};

export const formatBookingTimeRange = (schedule) => `${formatTime(schedule.scheduled_started_at)} - ${formatSameDayEndTime(schedule.scheduled_started_at, schedule.scheduled_ended_at)}`;

export const formatBookingProduct = (ptBooking) => `${ptBooking.product_name}, ${ptBooking.lesson_minutes}분`;

export const invalidatePtBookingSchedules = (queryClient) => Promise.all([
    queryClient.invalidateQueries({queryKey: ['pt-bookings']}),
    queryClient.invalidateQueries({queryKey: ['availabilities']}),
    queryClient.invalidateQueries({queryKey: ['availability-slots']}),
    queryClient.invalidateQueries({queryKey: ['trainers']}),
    queryClient.invalidateQueries({queryKey: ['pt-booking-options']}),
    queryClient.invalidateQueries({queryKey: ['lessons']}),
    queryClient.invalidateQueries({queryKey: ['pt-tickets']}),
    queryClient.invalidateQueries({queryKey: ['notification-summary']}),
]);

export const isRejectedWith = (error, message) => error.response !== undefined && error.response.status === 403 && error.response.data.message === message;

export const isNotFoundError = (error) => error.response !== undefined && error.response.status === 404;

export const isNetworkOrServerError = (error) => error.response === undefined || error.response.status >= 500;

export const isPathUnder = (pathname, prefix) => pathname === prefix || pathname.startsWith(prefix + '/');

export const getGuardByPathname = (pathname) => {
    if (isPathUnder(pathname, '/trainer')) return 'trainer';
    if (isPathUnder(pathname, '/owner')) return 'owner';
    if (isPathUnder(pathname, '/admin')) return 'admin';
    return 'api';
};

export const getHomePathByPathname = (pathname) => AUTH_GUARDS[getGuardByPathname(pathname)].homePath;

export const toHexColor = (value) => {
    const color = String(value).trim().toLowerCase();
    const rgbMatch = color.match(/^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/);
    if (rgbMatch) return '#' + rgbMatch.slice(1).map(component => Number(component).toString(16).padStart(2, '0')).join('');
    const shortHexMatch = color.match(/^#([0-9a-f])([0-9a-f])([0-9a-f])$/);
    if (shortHexMatch) return '#' + shortHexMatch.slice(1).map(digit => digit + digit).join('');
    return color;
};

export const isEditorTextColor = (value) => EDITOR_TEXT_COLORS.some((color) => color.value === toHexColor(value));

export const hasBackHistory = () => window.navigation?.canGoBack ?? window.history.length > 1;

export const refetchStaleActiveQueries = (queryClient) => {
    window.setTimeout(() => queryClient.refetchQueries({type: 'active', stale: true}, {cancelRefetch: false}), 0);
};

export const getHrefWithSearchParams = (path, params) => {
    const queryString = new URLSearchParams(Object.entries(params).filter(([, value]) => value !== '')).toString();
    return queryString === '' ? path : `${path}?${queryString}`;
};

export const closeKeyboard = () => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
};

export const getCheckInQrUrl = (origin, checkInCode) => `${origin}${CHECK_IN_PATH}?${new URLSearchParams({[CHECK_IN_CODE_PARAM]: checkInCode})}`;

export const getCheckInCodeFromQr = (qrText) => {
    let url;
    try {
        url = new URL(qrText);
    } catch {
        return null;
    }

    if (url.pathname !== CHECK_IN_PATH) return null;
    return url.searchParams.get(CHECK_IN_CODE_PARAM);
};
