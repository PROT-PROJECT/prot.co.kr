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

// 여러 개 고르는 enum 값 목록을 고른 순서가 아니라 enum 순서(orderedValues)로 맞춘다 (예약 운동 목적, 트레이너 전문분야)
export const sortByEnumOrder = (selectedValues, orderedValues) => orderedValues.filter(orderedValue => selectedValues.includes(orderedValue));

// 여러 개 고르는 enum 값 목록에서 value 를 켜고 끈다. 결과는 enum 순서다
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

// useInfiniteQuery 결과의 전체 개수. 빈 목록 판정(getTotal(data) === 0)에 쓴다
export const getTotal = (data) => data.pages[0].meta.total;

// 무한 목록(useInfiniteQuery 의 data)의 모든 쪽에서 조건에 맞는 첫 항목. 없으면 undefined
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

// http, https 주소인지 (수업일지 외부 링크). 주소로 읽을 수 없는 글자면 false 다. 서버(url:http,https)가 더 엄격해서 서버가 거절하는 주소도 있다
export const isHttpUrl = (value) => {
    try {
        return ['http:', 'https:'].includes(new URL(value).protocol);
    } catch {
        return false;
    }
};

// www.naver.com 처럼 http://, https:// 없이 넣은 주소는 앞에 https:// 를 붙인다
// 빈 값과 scheme 이 있는 주소(ftp://, mailto: 등)는 그대로 둔다. 콜론 뒤가 숫자면 포트라서(naver.com:8080) 붙인다
export const normalizeLinkUrl = (value) => {
    if (value === '' || /^[a-z][a-z\d+.-]*:(?!\d)/i.test(value)) return value;
    return `https://${value}`;
};

// 링크 미리보기를 받지 못했을 때의 미리보기 (LinkPreviewCard). 주소에서 도메인만 꺼낸다 (앞의 www. 는 뺀다). url 은 http, https 주소다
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

// 로그인 화면으로 보낼 주소. 로그인 버튼은 로그인 화면 주소로만 보내지 말고 router.push(getLoginPath()) 로 보낸다 (버튼을 누르는 순간에 부른다)
// 지금 주소(경로와 쿼리)를 redirect 로 실어, 로그인하면 useAuth 의 login 이 보던 화면으로 돌려보낸다
// 로그인과 가입 과정의 화면은 돌아올 곳이 아니라서, 그 화면 대신 그 화면의 주소에 실려 있던 redirect 를 넘긴다. 그런 화면을 더 만들면 아래 목록에 더한다
// 회원앱 로그인(/sign-in), 회원가입(/sign-up) 화면이다
export const getLoginPath = () => {
    const { pathname, search } = window.location;
    const { loginPath } = AUTH_GUARDS.api;
    const isLoginFlow = ['/sign-in', '/sign-up'].some(path => pathname.startsWith(path));
    const returnPath = isLoginFlow ? new URLSearchParams(search).get('redirect') : pathname + search;

    return returnPath ? `${loginPath}?redirect=${encodeURIComponent(returnPath)}` : loginPath;
};

// 로그인 토큰(JWT)의 내용(payload)을 돌려준다. iat 발급 시각, exp 만료 시각은 초 단위다. 서명은 보지 않는다 (토큰이 맞는지는 서버가 본다)
// JWT 가운데 조각은 base64url 이라 base64 글자로 바꿔 읽는다. 끝의 = 가 없어도 atob 가 읽는다
export const getTokenPayload = (token) => {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(payload));
};

/*
 * 로그인한 회원이 갈 화면 (스플래쉬, 로그인, 계정 복구, 닉네임작성). 센터를 고르지 않았으면 센터 선택(01 로그인 결과), 골랐으면 homePath
 * 로그인 화면은 homePath 로 null 을 넘긴다. useAuth.login 의 nextPath 가 null 이면 로그인 전에 보던 화면(redirect)이나 홈으로 간다
 */
export const getSignedInPath = (user, homePath = AUTH_GUARDS.api.homePath) => (user.center_id ? homePath : CENTER_SELECT_PATH);

export const isNumeric = (value) => {
    if (!value) return false;
    return /^\d+$/.test(String(value));
};

export const limitString = (input, limit) => input.substring(0, limit);

// 숫자를 min 이상 max 이하로 맞춘다
export const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

// 날짜를 한국 시간의 년, 월, 일, 시, 분으로 나누는 포맷터. 서버(Node)와 브라우저의 시간대와 상관없이 한국 시간으로 읽는다
// API 는 날짜를 UTC('...Z')로 내려 주는데, 실행 환경 시간대로 읽으면 UTC 서버에서 그린 HTML 이 9시간 이르게 나가고 브라우저 화면과 달라 hydration 오류가 난다
// en-GB 는 기본이 24시간제라 hourCycle 을 모르는 브라우저(Safari 12 등)에서도 24시간으로 나온다
const KST_DATE_TIME_FORMAT = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
});

// 한국 시간의 년, 월, 일, 시, 분 (월 이하는 두 자리 글자)
// 시간대가 붙은 값('...Z'), Date, 숫자는 그 순간의 한국 시간으로 읽는다
// 시간대 없이 적힌 글자('2026-10-06', '2026-10-22 02:25:30')는 한국 시간으로 적힌 값이라, 시각으로 바꾸지 않고 적힌 숫자를 그대로 쓴다
// (시각으로 바꿔 다시 읽으면 한국이 UTC+8:30 이던 때나 서머타임이던 때의 값이 적힌 것과 다르게 나온다)
// new Date(년, 월, 일) 처럼 실행 환경의 시각으로 만든 Date 는, 실행 환경이 한국 시간이 아니면 날짜가 달라질 수 있다
const getKstDateParts = (date) => {
    const localMatch = typeof date === 'string' ? date.match(Regex.LOCAL_DATE_TEXT) : null;
    if (localMatch) {
        const [, year, month, day, hour = '00', minute = '00'] = localMatch;
        return {year, month: month.padStart(2, '0'), day: day.padStart(2, '0'), hour: hour.padStart(2, '0'), minute};
    }

    const dateObject = new Date(date);

    // 잘못된 날짜(undefined 등)는 Intl 이 오류를 내므로 NaN 으로 나오게 둔다 (값 하나 때문에 화면 전체가 오류로 바뀌지 않게)
    if (Number.isNaN(dateObject.getTime())) {
        return {year: NaN, month: NaN, day: NaN, hour: NaN, minute: NaN};
    }

    return Object.fromEntries(KST_DATE_TIME_FORMAT.formatToParts(dateObject).map(part => [part.type, part.value]));
};

export const formatDate = (date, delimiter = '-') => {
    const {year, month, day} = getKstDateParts(date);

    return `${year}${delimiter}${month}${delimiter}${day}`;
};
// 기간 글자 (2026.12.20 ~ 2027.01.19). delimiter 는 formatDate 와 같다
export const formatDateRange = (startDate, endDate, delimiter = '-') => `${formatDate(startDate, delimiter)} ~ ${formatDate(endDate, delimiter)}`;
export const formatDateTime = (date, delimiter = '-') => {
    const {year, month, day, hour, minute} = getKstDateParts(date);

    return `${year}${delimiter}${month}${delimiter}${day} ${hour}:${minute}`;
};

// 한국 시간의 년 (숫자). 자격증 취득연도처럼 올해까지 고르는 목록이 쓴다 (서버도 한국 시간 올해까지 받는다)
export const getKstYear = (date) => Number(getKstDateParts(date).year);

// yyyyMMddHHmmss 형식의 packed 문자열을 yyyy-MM-dd HH:mm 표시 포맷으로 변환
export const formatPackedDateTime = (string) => {
    const year = string.substring(0, 4);
    const month = string.substring(4, 6);
    const day = string.substring(6, 8);
    const hour = string.substring(8, 10) || '00';
    const minute = string.substring(10, 12) || '00';
    const second = string.substring(12, 14) || '00';
    // 적힌 시각을 그대로(한국 시간) 쓰도록 시간대 없는 글자로 넘긴다
    return formatDateTime(`${year}-${month}-${day} ${hour}:${minute}:${second}`);
};

// 프로필 원 안에 넣는 이름 첫 글자 (센터, 트레이너앱과 대표 웹의 사람 이름)
export const getNameInitial = (name) => name.charAt(0);

// 두 글자 성. 이 성으로 시작하는 세 글자 이상 이름은 셋째 글자가 이름 첫 글자다 (남궁민 → 민)
const COMPOUND_SURNAMES = ['남궁', '황보', '제갈', '사공', '선우', '서문', '독고', '동방'];

// 한글 이름의 성을 뺀 첫 글자. 회원앱의 트레이너, 대표 이니셜이 쓴다 (김민수 → 민). 회원앱 Figma 는 모두 이 글자다 (정해야할것 연동-12)
// 두 글자 성(COMPOUND_SURNAMES)으로 시작하는 세 글자 이상 이름은 셋째 글자, 그 밖의 두 글자 이상 이름은 둘째 글자를 쓴다 (김빛나리 → 빛)
// 선우처럼 이름에도 쓰는 성은 성으로 본다. 한 글자이거나 한글로만 된 이름이 아니면 첫 글자를 쓴다
export const getGivenNameInitial = (name) => {
    if (!Regex.HANGUL_NAME.test(name) || name.length === 1) return name.charAt(0);

    const hasCompoundSurname = name.length >= 3 && COMPOUND_SURNAMES.includes(name.slice(0, 2));

    return name.charAt(hasCompoundSurname ? 2 : 1);
};

// 트레이너 경력 년차 글자 (트레이너 카드, 이름 검색 결과 8년차). 경력이 빈 트레이너(career_years null)는 부르는 쪽이 그리지 않는다
export const formatCareerYears = (careerYears) => `${careerYears}년차`;

// 트레이너 소속 센터(centers) 가운데 지금 센터 행 (is_current 1). 없으면 undefined (근무 중인 센터가 없는 트레이너)
export const findCurrentCenterTrainer = (centers) => centers.find(centerTrainer => centerTrainer.is_current === 1);

// 트레이너 프로필의 자격증과 경력 행 (회원앱 트레이너 프로필, 트레이너앱 내 프로필의 TrainerCredentialSection). trainer: 트레이너 상세 (trainer_profile.certificates, centers)
// 자격증(이름, 취득연도) 뒤에 퇴사하지 않은 소속 센터(센터명, {가입 연도} - 현재)를 잇는다. 지금 센터만 아령 아이콘이다 (06 프론트 연동 6)
// Figma 의 학력 행은 입력하는 칸이 없어 두지 않는다 (정해야할것 06-9)
export const getTrainerCredentials = (trainer) => [
    ...trainer.trainer_profile.certificates.map(certificate => ({
        id: `certificate-${certificate.id}`,
        title: certificate.name,
        period: String(certificate.acquired_year),
        isCurrentCenter: false,
        // 관리자가 인증한 자격증은 verified_at 이 채워진다 (정해야할것 06-8)
        isVerified: certificate.verified_at !== null,
    })),
    ...trainer.centers.map(centerTrainer => ({
        id: `center-${centerTrainer.id}`,
        title: centerTrainer.center.name,
        // joined_on 은 'YYYY-MM-DD' 날짜 글자다
        period: `${centerTrainer.joined_on.slice(0, 4)} - 현재`,
        isCurrentCenter: centerTrainer.is_current === 1,
        isVerified: false,
    })),
];

// 시(정수)를 HH:00 으로 바꾼다 (6 → 06:00, 24 → 24:00)
export const formatHour = (hour) => `${String(hour).padStart(2, '0')}:00`;

// 요일 한 글자. Date 의 getUTCDay 순서(일요일 0)다
const WEEKDAY_LETTERS = ['일', '월', '화', '수', '목', '금', '토'];

// 한국 시간의 월, 일(숫자)과 요일 한 글자 (마이피티 날짜 상자 11월 / 21, 날짜 칸 토 / 21)
// 요일은 한국 날짜의 년, 월, 일로 만든 UTC 날짜로 센다. 실행 환경 시간대에 따라 요일이 바뀌지 않는다
export const getMonthDayWeekday = (date) => {
    const {year, month, day} = getKstDateParts(date);
    const weekdayIndex = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day))).getUTCDay();

    return {month: Number(month), day: Number(day), weekday: WEEKDAY_LETTERS[weekdayIndex]};
};

// 한국 시간의 'M월 D일' (수업일지 작성자 줄 5월 12일 작성)
export const formatMonthDay = (date) => {
    const {month, day} = getMonthDayWeekday(date);

    return `${month}월 ${day}일`;
};

// 한국 시간의 'YYYY년 M월 D일' (계정복구 모달 가입일 2026년 9월 8일)
export const formatKoreanDate = (date) => {
    const {year, month, day} = getKstDateParts(date);

    return `${year}년 ${Number(month)}월 ${Number(day)}일`;
};

// 올해는 'M월 D일', 다른 해는 'YYYY년 M월 D일' (formatMonthDayTime 의 날짜 부분)
export const formatMonthDayOrFullDate = (date) => (
    getKstDateParts(date).year === getKstDateParts(new Date()).year ? formatMonthDay(date) : formatKoreanDate(date)
);

// 한국 시간의 'M월 D일 (요일)' (마이피티 카드 5월 12일 (수), 신청내역 일시, 상담신청 띠 요약)
export const formatMonthDayWeekday = (date) => {
    const {month, day, weekday} = getMonthDayWeekday(date);

    return `${month}월 ${day}일 (${weekday})`;
};

// 한국 시간의 시각 'HH:MM' (신청내역 5월 14일 (수) 19:00)
export const formatTime = (date) => {
    const {hour, minute} = getKstDateParts(date);

    return `${hour}:${minute}`;
};

const DAY_MILLISECONDS = 24 * 60 * 60 * 1000;

// 한국 날짜를 1970-01-01 부터 센 날 수. 두 날짜가 며칠 떨어졌는지 셀 때 쓴다
// 한국 날짜의 년, 월, 일로 만든 UTC 날짜로 세서 실행 환경 시간대에 따라 바뀌지 않는다
const getKstDayNumber = (date) => {
    const {year, month, day} = getKstDateParts(date);

    return Date.UTC(Number(year), Number(month) - 1, Number(day)) / DAY_MILLISECONDS;
};

// 요일 한 글자로 쓰는 날의 범위. 오늘부터 7일 안이면 같은 요일이 두 번 나오지 않는다
const WEEKDAY_LABEL_DAYS = 7;

// 한국 시간의 '오늘 8:00', '어제 21:00', 그 전은 '5.21 14:00', 다른 해는 '2025.5.21 14:00' (트레이너 회원 목록의 마지막 활동)
// 시는 Figma 대로 앞에 0 을 붙이지 않는다. 마지막 활동은 오늘 예정 수업까지 세서 아직 오지 않은 오늘 시각도 '오늘' 이다
export const formatPastDayTime = (date) => {
    const dayOffset = getKstDayNumber(new Date()) - getKstDayNumber(date);
    const {year, month, day, hour, minute} = getKstDateParts(date);
    const time = `${Number(hour)}:${minute}`;

    if (dayOffset === 0) return `오늘 ${time}`;
    if (dayOffset === 1) return `어제 ${time}`;

    const monthDay = `${Number(month)}.${Number(day)}`;
    return year === getKstDateParts(new Date()).year ? `${monthDay} ${time}` : `${year}.${monthDay} ${time}`;
};

// 한국 시간의 '오늘 19:00', '내일 11:00', '수 20:00' (트레이너 카드의 예약 가능 시각)
// 모레부터 오늘을 포함한 7일 안은 요일 한 글자로 쓴다. 지난 날(자정을 넘긴 어제 시각 등)과 7일 뒤는 앞으로 올 요일로 읽히지 않게 '11월 20일 23:00' 처럼 날짜로 쓴다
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

export const isTodayOrPast = (date) => getKstDayNumber(date) <= getKstDayNumber(new Date());

const MINUTE_MILLISECONDS = 60 * 1000;

// 한국 시간의 년, 월, 일, 시, 분을 1970-01-01 00:00 부터 센 분 수. 두 시각이 몇 분 떨어졌는지 셀 때 쓴다
// getKstDayNumber 처럼 한국 시간의 숫자로 만든 UTC 시각으로 세서, 시간대 없이 적힌 글자도 한국 시간으로 읽는다 (초는 버린다)
const getKstMinuteNumber = (date) => {
    const {year, month, day, hour, minute} = getKstDateParts(date);

    return Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute)) / MINUTE_MILLISECONDS;
};

// 지난 시각을 지금에서 떨어진 만큼으로 쓴다 (오늘 받은 알림 카드 10분 전, 1시간 전, 15 프론트 연동 1)
// Figma 에 없는 1분 안쪽은 '방금 전' 으로 둔다 (트레이너앱 예약 신청 시트 문구). 오늘 받은 알림에 쓰여 시간 단위까지만 센다
// 분 단위로 센다 (13:59:50 에 받은 알림은 14:00:10 에 1분 전이다)
export const formatElapsedTime = (date) => {
    const minutes = getKstMinuteNumber(new Date()) - getKstMinuteNumber(date);

    if (minutes < 1) return '방금 전';
    if (minutes < 60) return `${minutes}분 전`;

    return `${Math.floor(minutes / 60)}시간 전`;
};

// 대표 웹에서 문의를 쓴 회원 이름. 익명으로 접수한 문의는 대표 경로 응답에 회원(center_user)이 없어 '익명' 이다 (대시보드 문의 카드, 문의 패널)
export const getInquiryAuthorName = (inquiry) => (inquiry.center_user === null ? '익명' : inquiry.center_user.name);

// 들어온 때 오늘이면 '방금 전', '30분 전', '2시간 전', 어제면 '어제', 그 전이면 '3일 전', '40일 전' (대표 웹 문의, 상담 신청, 수업 일지. Figma 30분, 2시간 전, 어제, 12분 전)
// 날짜는 한국 날짜로 센다 (어제 23시에 들어와 2시간이 지났어도 '어제'). 주, 개월 단위는 Figma 에 없어 쓰지 않는다 (정해야할것 대표연동-6)
export const formatReceivedTime = (date) => {
    const days = getKstDayNumber(new Date()) - getKstDayNumber(date);

    if (days < 1) return formatElapsedTime(date);
    if (days === 1) return '어제';

    return `${days}일 전`;
};

// 마지막으로 온 때 '오늘 09:15', '어제 19:00', 그 전이면 '10일 전' (대표 회원 관리 방문 수 칸. Figma 오늘 18:30, 어제 19:00, 10일 전)
// 트레이너 회원 목록의 마지막 활동(formatPastDayTime)과 달리 시 앞에 0 을 붙이고 이틀 전부터는 날 수로 쓴다 (두 Figma 가 다르다)
export const formatLastVisit = (date) => {
    const days = getKstDayNumber(new Date()) - getKstDayNumber(date);

    if (days < 1) return `오늘 ${formatTime(date)}`;
    if (days === 1) return `어제 ${formatTime(date)}`;

    return `${days}일 전`;
};

// 대표 웹 목록 카드 아래 인원 글자 '1 - 10 / 312 명'. 페이지 목록 응답의 meta 로 만들고, 목록이 비면 '0 / 0 명' 이다 (unit: 명, 건)
// 마지막 페이지보다 뒤 페이지(행이 없어 from, to 가 null)는 쓰는 쪽이 마지막 페이지로 옮긴 뒤 부른다
export const formatListCountLabel = (meta, unit) => (meta.total === 0 ? `0 / 0 ${unit}` : `${meta.from} - ${meta.to} / ${meta.total} ${unit}`);

export const formatAppStatMemberCount = count => (count === null ? `${CENTER_APP_STAT_MIN_MEMBER_COUNT}명 미만` : `${formatNumber(count)}명`);

export const formatLabeledCounts = entries => entries.map(([label, count]) => `${label} ${formatNumber(count)}`).join(', ');

export const getChangeRate = (current, previous) => {
    if (previous === 0) return null;
    const rate = (current - previous) / previous * 100;

    return Math.sign(rate) * Math.round(Math.abs(rate) * 10) / 10;
};

// 에디터 HTML 을 줄 글로 바꾼다. 문단, 줄바꿈은 줄로, 다른 태그는 빼고, 글자 표기(&lt; 등)는 글자로 되돌린다
// 공지 본문이 비었는지 볼 때 쓴다 (에디터는 빈 본문도 <p><br></p> 같은 HTML 이다)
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

// 에디터 HTML 에 내용이 있는지 (공지 본문이 비었는지). 글자가 없어도 이미지, 영상을 넣었으면 내용이 있다
export const hasEditorContent = (html) => editorHtmlToText(html).trim() !== '' || /<(img|iframe|video)\b/i.test(html);

// 증감 부호. 늘면 '+', 줄면 Figma 의 마이너스 기호 '−', 같으면 부호 없이 (대표 대시보드 KPI, 공지 조회수 카드, 결제 매출 카드)
export const getChangeSign = (change) => {
    if (change > 0) return '+';
    if (change < 0) return '−';
    return '';
};

// 증감률 글자 '+18.2%', '−3%' (대표 대시보드 KPI, 공지 조회수 카드, 결제 매출 카드)
export const formatChangeRate = (rate) => `${getChangeSign(rate)}${Math.abs(rate)}%`;

// 한국 시간의 '5월 19일 20:41', 올해가 아니면 '2025년 5월 19일 20:41' (대표 문의 상세의 접수한 때, 답변한 때)
export const formatMonthDayTime = (date) => `${formatMonthDayOrFullDate(date)} ${formatTime(date)}`;

// 시작한 날 안에서 본 끝 시각 'HH:MM'. 다음 날로 넘어가면(23:30 ~ 00:30) 그날 '24:00' 이다 (트레이너 일정 마감 칸, 지난 수업 기록 진행 확인 시트의 시간 목록)
export const formatSameDayEndTime = (startedAt, endedAt) => (formatDate(endedAt) === formatDate(startedAt) ? formatTime(endedAt) : '24:00');

// 실제로 끝낸 시각 'HH:MM' (지난 수업 기록의 실제 수업 시간). 다음 날 0시 정각에 끝났으면 '24:00', 자정을 넘겨 끝냈으면 그 시각(23:30 - 00:20) 그대로다
export const formatActualEndTime = (startedAt, endedAt) => (formatDate(endedAt) !== formatDate(startedAt) && formatTime(endedAt) === '00:00' ? '24:00' : formatTime(endedAt));

// 받은 때 '방금 전', '10분 전', '3시간 전', 하루가 넘으면 '2일 전' (트레이너앱 예약 요청 시트. 신청은 7일 앞까지 받아 며칠 전에 받은 신청도 연다)
export const formatElapsedDays = (date) => {
    const hours = Math.floor((getKstMinuteNumber(new Date()) - getKstMinuteNumber(date)) / 60);

    return hours < 24 ? formatElapsedTime(date) : `${Math.floor(hours / 24)}일 전`;
};

// 한국 시간의 'M/D' (예: 5/12)
export const formatSlashMonthDay = (date) => {
    const {month, day} = getMonthDayWeekday(date);

    return `${month}/${day}`;
};

// 지금부터 그 시각까지 남은 분 (지난 시각이면 음수). 분 단위로 센다 (트레이너 회원 상세 수업시작확정 모달 '10분 전')
export const getMinutesUntil = (date) => getKstMinuteNumber(date) - getKstMinuteNumber(new Date());

// 두 시각 사이의 분 (수업 예정 시작과 끝 사이 60분)
export const getMinutesBetween = (startedAt, endedAt) => getKstMinuteNumber(endedAt) - getKstMinuteNumber(startedAt);

// 수업 부위 이름 '하체'. 시작 전 수업은 일지가 없고 일지에 부위를 고르지 않았을 수도 있어 그때는 null (트레이너 일정 행, 오늘의 PT, PT 내역)
export const getLessonBodyPartLabel = (lesson) => (lesson.journal !== null && lesson.journal.body_part !== null ? FormatBodyPart[lesson.journal.body_part] : null);

// 회원별 PT 내역 카드 제목 '11회차, 하체'. 일지가 없거나 부위가 없으면 회차만 (트레이너앱 회원 상세, 대표 웹 회원별 정보 패널)
export const formatLessonTitle = (lesson, separator) => [`${lesson.round}회차`, getLessonBodyPartLabel(lesson)].filter(Boolean).join(separator);

// 회원별 PT 내역 카드 둘째 줄 '5월 12일 / 총 6,840 kg'. 일지가 없으면 날짜만. 무게는 0.5kg 단위라 소수점을 살린다
export const formatLessonSummary = (lesson, separator) => {
    const date = formatMonthDay(lesson.scheduled_started_at);

    return lesson.journal === null ? date : `${date}${separator}총 ${lesson.journal.total_volume.toLocaleString()} kg`;
};

// 트레이너 담당 회원 행 아래 줄 (트레이너앱 회원 목록, 대표 웹 회원 리스트 패널). 만료 회원은 '만료 / 재등록 권유',
// 마지막 활동이 있으면 '오늘 8:00', '5.21 14:00', 없으면(예정 수업만 있는 신규 회원) 비운다
// separator: 잇는 글자. 트레이너앱, 대표 웹 모두 ' / ' 를 쓴다 (대표연동-13)
export const getTrainerUserDetail = (trainerUser, separator) => {
    if (trainerUser.status === UserStatus.EXPIRED) return `만료${separator}재등록 권유`;

    return trainerUser.last_activity_at === null ? '' : formatPastDayTime(trainerUser.last_activity_at);
};

// 인증번호 남은 시간 '2:59' (분은 앞에 0 을 붙이지 않는다). 회원앱, 트레이너앱 인증번호 칸과 대표 웹 인증번호 받기 버튼이 같이 쓴다
export const formatRemainingTime = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

// 초를 시계 모양 '48:20' 으로 쓴다. 한 시간이 넘으면 '1:02:03' (트레이너 수업 진행 시간)
export const formatElapsedClock = (totalSeconds) => {
    const [hours, minutes, seconds] = getClockParts(totalSeconds);

    return hours === '00' ? `${minutes}:${seconds}` : `${Number(hours)}:${minutes}:${seconds}`;
};

// 시, 분, 초를 늘 두 자리로 나눈 시계 글자 ['00', '24', '12']. formatElapsedClock, formatClockTime 이 쓴다
export const getClockParts = (totalSeconds) => (
    [Math.floor(totalSeconds / 3600), Math.floor(totalSeconds % 3600 / 60), totalSeconds % 60].map(part => String(part).padStart(2, '0'))
);

// 운동 시간을 늘 시, 분, 초 두 자리 '00:24:12' 로 쓴다 (홈 운동 타이머 카드, 나의 운동 경과 시간, 루틴 진행 제목 아래 운동 시간)
export const formatClockTime = (totalSeconds) => getClockParts(totalSeconds).join(':');

// 운동 무게 '80kg'. 0 은 세트 입력 카드처럼 '맨몸' 이다 (회원 루틴 진행의 기록 알림, 끝난 운동 기록, 세트 입력 카드의 직전 세트)
export const formatWorkoutWeight = (weight) => (weight === 0 ? '맨몸' : `${weight}kg`);

// 수업일지 임시저장 글에 남은 고친 무게와 횟수 {일지 운동 행 id: {weight, reps}}. 지금 일지에 없는 운동 행과 무게를 고치지 않은 행은 뺀다
// 트레이너앱 수업일지 작성, 수정(LessonJournalForm)과 지난 수업 기록(LessonRecordWrite)이 임시저장을 불러올 때 쓴다
export const toDraftRecordMap = (draftExercises, exercises) => {
    const exerciseIds = new Set(exercises.map(exercise => exercise.id));
    return Object.fromEntries(draftExercises
        .filter(draftExercise => exerciseIds.has(draftExercise.id) && draftExercise.weight !== undefined)
        .map(draftExercise => [draftExercise.id, {weight: draftExercise.weight, reps: draftExercise.reps}]));
};

/*
 * 세트 입력 카드의 직전 세트: 지금 운동에서 지금 세트보다 앞 순서의 세트 가운데 기록한 마지막 세트 {weight, reps}. 첫 세트이거나 앞 세트를 기록하지 않았으면 null
 * 트레이너앱 수업 진행 중(일지에 기록한 세트)과 회원앱 루틴 진행(완료한 운동 세트)이 쓴다
 * routineSets: 지금 운동의 루틴 세트, currentRoutineSet: 지금 세트, getRecordedSet: 루틴 세트를 받아 기록한 무게와 횟수(없으면 undefined)를 돌려준다
 */
export const findPreviousSet = (routineSets, currentRoutineSet, getRecordedSet) => {
    const previousRecordedSets = routineSets
        .filter(routineSet => routineSet.order < currentRoutineSet.order && getRecordedSet(routineSet) !== undefined)
        .sort((first, second) => second.order - first.order);
    if (previousRecordedSets.length === 0) return null;

    const {weight, reps} = getRecordedSet(previousRecordedSets[0]);
    return {weight, reps};
};

// 분을 '10분', '2시간', '2시간 10분' 으로 쓴다
export const formatHourMinutes = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const restMinutes = minutes % 60;
    if (hours === 0) return `${restMinutes}분`;

    return restMinutes === 0 ? `${hours}시간` : `${hours}시간 ${restMinutes}분`;
};

// 한국 시간의 12시간제 시각 'h:MM' (메시지 말풍선 옆 보낸 시각 2:01). Figma 대로 오전, 오후를 붙이지 않는다
export const formatTwelveHourTime = (date) => {
    const {hour, minute} = getKstDateParts(date);

    return `${Number(hour) % 12 || 12}:${minute}`;
};

// 한국 시간의 오전, 오후를 붙인 12시간제 시각 (메시지 대화 목록 오후 2:14)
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

// 한국 날짜로 두 날짜가 며칠 떨어졌는지 (끝 - 시작, 일). 회원권 정보 진행 막대의 전체 기간
export const countDaysBetween = (startDate, endDate) => getKstDayNumber(endDate) - getKstDayNumber(startDate);

// 한국 시간의 달 'YYYY-MM' (체크인 달력이 부르는 GET /api/check-ins 의 month)
export const getYearMonth = (date) => formatDate(date).slice(0, 7);

// 'YYYY-MM' 달을 offset 달만큼 옮긴 달 (체크인 달력의 이전 달 -1, 다음 달 1)
export const addMonths = (yearMonth, offset) => {
    const [year, month] = yearMonth.split('-').map(Number);

    return new Date(Date.UTC(year, month - 1 + offset, 1)).toISOString().slice(0, 7);
};

// 'YYYY-MM' 달의 'YYYY년 M월' (체크인 달력 제목 2026년 5월)
export const formatYearMonth = (yearMonth) => {
    const [year, month] = yearMonth.split('-').map(Number);

    return `${year}년 ${month}월`;
};

// 'YYYY-MM' 달의 달력 칸 (일요일부터). 1일 앞 요일 칸은 null 이고, 그 뒤로 말일까지 {date: 'YYYY-MM-DD', day: 일} 이 이어진다
export const getCalendarDays = (yearMonth) => {
    const [year, month] = yearMonth.split('-').map(Number);
    const firstWeekdayIndex = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
    const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();

    return [
        ...Array.from({length: firstWeekdayIndex}, () => null),
        ...Array.from({length: lastDay}, (_, index) => ({date: `${yearMonth}-${String(index + 1).padStart(2, '0')}`, day: index + 1})),
    ];
};

// 헬린이 탈출(헬스 초보자) 전의 남은 출석 횟수
export const formatEscapeRemaining = (remaining) => (remaining === 1 ? '한 번만 더 오면 헬린이 탈출이에요!' : `헬린이 탈출까지 ${remaining}번 남았어요.`);

// 칭호는 누적 출석일(모든 지점)로 받는다. 이 값을 주지 않는 서버는 지금 지점의 출석일, 하루를 10 XP 로 친 칭호 기준으로 본다
export const getTitleDays = (growth) => growth.title_days ?? growth.attendance_count;

export const getRequiredDays = (title) => title.days ?? title.threshold / 10;

// 다음 칭호까지 6일 이상 남으면 5일 단위 목표도 함께 보여 준다 (Figma 출석 보상과 칭호 기준)
export const getNextMilestone = (days) => (Math.floor(days / 5) + 1) * 5;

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

export const formatWorkoutDuration = (totalSeconds) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor(totalSeconds % 3600 / 60);
    const seconds = totalSeconds % 60;

    return hours === 0 ? `${minutes}분 ${seconds}초` : `${hours}시간 ${minutes}분 ${seconds}초`;
};

// 출석의 입장, 퇴장 시각을 '19:42 - 21:08' 로 쓴다 (체크인 최근 출석, 오늘 출석 카드, 퇴장 알림). 퇴장한 출석에만 쓴다
export const formatCheckInTimeRange = (checkIn) => `${formatTime(checkIn.checked_in_at)} - ${formatTime(checkIn.checked_out_at)}`;

// 회원앱 대화의 상대 계정. 트레이너와의 대화는 trainer, 대표와의 대화는 owner 다 (12 대화 상대 조합)
export const getUserConversationPartner = (conversation) => (conversation.type === ConversationType.OWNER_USER ? conversation.owner : conversation.trainer);

// 회원앱 대화의 상대 이름 (김민수 트레이너, 박지훈 대표). 대화 목록 행과 대화 머리줄에 쓴다
export const formatUserConversationName = (conversation) => {
    const title = conversation.type === ConversationType.OWNER_USER ? '대표' : '트레이너';

    return `${getUserConversationPartner(conversation).name} ${title}`;
};

// 트레이너앱 대화의 상대 이름. 회원과의 대화는 회원 이름(이지훈), 대표와의 대화는 '박지훈 대표' 다. 대화 목록 행과 대화 머리줄에 쓴다
export const formatTrainerConversationName = (conversation) => (
    conversation.type === ConversationType.OWNER_TRAINER ? `${conversation.owner.name} 대표` : conversation.center_user.name
);

// 대화 목록의 마지막 메시지 글. 글 메시지가 아니면 종류 문구(사진, 파일, PT 종료 확정 안내)를 쓴다
export const formatMessagePreview = (message) => (message.type === MessageType.TEXT ? message.body : FormatMessageType[message.type]);

// 트레이너앱 메시지 목록의 마지막 메시지. 수업 안내 카드는 대화 가운데 안내와 같은 문구다 (트레이너가 보낸 쪽)
export const formatTrainerMessagePreview = (message) => FormatTrainerLessonNoticeType[message.type] ?? formatMessagePreview(message);

// 글자를 검색어와 처음 맞는 부분의 앞, 맞는 부분, 뒤로 나눈다. 검색어가 비었거나 맞는 곳이 없으면 match 는 빈 글자다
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

/*
* 연락처 정제 — 숫자만 추출 + 최대 11자리로 제한
* */
export const sanitizeContact = (input) => limitString(extractNumber(input), 11);

/**
* 주민등록번호 정제 — 숫자만 추출 + 최대 13자리로 제한
*/
export const sanitizeResidentRegistrationNumber = (input) => limitString(extractNumber(input), 13);

/**
* 사업자등록번호 정제 — 숫자만 추출 + 최대 10자리로 제한
*/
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

    // 서울 지역번호 (02)
    if (numbers.startsWith('02')) {
        if (numbers.length === 10) {
            // 02-1234-4567
            return numbers.replace(/(\d{2})(\d{4})(\d{4})/, '$1-$2-$3');
        } else if (numbers.length === 9) {
            // 02-123-4567
            return numbers.replace(/(\d{2})(\d{3})(\d{4})/, '$1-$2-$3');
        }
        return value;
    }

    // 전국 대표번호 (1588-1234). 1 로 시작하는 8자리라 0 으로 시작하는 휴대폰, 지역 번호를 쓰는 중에는 걸리지 않는다
    if (numbers.length === 8 && numbers.startsWith('1')) {
        return numbers.replace(/(\d{4})(\d{4})/, '$1-$2');
    }

    // 휴대폰 번호
    if (numbers.length === 11) {
        // 010-1234-5678
        return numbers.replace(/(\d{3})(\d{4})(\d{4})/, '$1-$2-$3');
    } else if (numbers.length === 10) {
        // 010-123-4567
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

// 숫자를 읽은 소리(영, 일, 이, 삼 ...)에 맞는 '(으)로'. 0 영, 3 삼, 6 육 은 받침이 있어 '으로', 나머지는 받침이 없거나 ㄹ 받침이라 '로'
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
    // 0 은 받침 없음, 8 은 ㄹ 받침
    return finalConsonantIndex === 0 || finalConsonantIndex === 8 ? '로' : '으로';
};

// 센터 요일별 시간 한 줄(CenterHour)의 시간 글자 (06:00 - 24:00). 휴무 줄인지는 부르는 쪽이 본다
export const formatHourRange = (hour) => `${hour.start_time} - ${hour.end_time}`;

// 예정 시작과 끝 시각이 있는 행(PT 예약, 수업)의 일시 '2026.11.24 14:00 - 15:00' (관리자 PT 예약, 수업, 수업일지)
export const formatScheduledTime = (item) => `${formatDateTime(item.scheduled_started_at, '.')} - ${formatTime(item.scheduled_ended_at)}`;

// 비어 있을 수 있는 시각. 없으면 빈 칸 표시(EMPTY_CELL_LABEL)다 (관리자 응답일, 취소일, 실제 시작과 종료)
export const formatNullableDateTime = (date) => (date === null ? EMPTY_CELL_LABEL : formatDateTime(date, '.'));

// 비어 있을 수 있는 휴대폰, 연락처. 없으면 빈 칸 표시(EMPTY_CELL_LABEL)다 (연락처를 적지 않은 센터, 탈퇴하고 7일이 지나 개인정보를 지운 회원과 트레이너)
export const formatNullableContact = (contact) => (contact === null ? EMPTY_CELL_LABEL : addHyphen(contact));

// enum 값 목록을 고르기 칸 고를 거리 [{value, label}] 로 바꾼다. labels 는 enums 의 Format 이름표다 (관리자 탭, 고르기 칸, select)
export const toSelectOptions = (values, labels) => values.map(value => ({value, label: labels[value]}));

// 센터 회원 명부 행의 '이름 (010-1234-5678)' (관리자 회원권, PT 이용권, 결제 패널)
export const formatCenterUserWithContact = (centerUser) => `${centerUser.name} (${addHyphen(centerUser.contact)})`;

export const formatNullableMinutes = (minutes) => (minutes === null ? EMPTY_CELL_LABEL : formatHourMinutes(minutes));

// 마케팅 수신 동의 여부 '동의', '미동의' (관리자 회원, 트레이너)
export const formatMarketingAgreement = (account) => (account.marketing_agreed_at ? '동의' : '미동의');

// 센터 오늘 운영 시간(today_hour) 글자. 휴무면 오늘 휴무, 아니면 시간 글자 앞에 openPrefix 를 붙인다 (센터 카드 '영업 06:00 - 24:00', 자세히보기 '06:00 - 24:00')
export const formatTodayHour = (todayHour, openPrefix = '') => (todayHour.is_closed ? '오늘 휴무' : `${openPrefix}${formatHourRange(todayHour)}`);

// 센터 요일별 시간 8줄(CenterHour) 중 휴무인 요일 글자 (일요일, 공휴일 휴무). 휴무인 줄이 없으면 휴무 없음 (센터 카드, 자세히보기의 영업시간 줄)
export const formatClosedDays = (hours) => {
    const closedDays = hours.filter(hour => hour.is_closed).map(hour => FormatWeekday[hour.day]);
    return closedDays.length ? `${closedDays.join(', ')} 휴무` : '휴무 없음';
};

// 한국 시간 오늘의 요일 값 (Weekday, MON ~ SUN). 공휴일인지는 보지 않는다 (대표 웹 센터 미리보기의 오늘 운영 시간)
// 요일은 한국 날짜의 년, 월, 일로 만든 UTC 날짜로 센다 (getMonthDayWeekday 와 같다). 실행 환경 시간대에 따라 요일이 바뀌지 않는다
const weekdaysFromSunday = [Weekday.SUN, Weekday.MON, Weekday.TUE, Weekday.WED, Weekday.THU, Weekday.FRI, Weekday.SAT];
export const getTodayWeekday = () => {
    const {year, month, day} = getKstDateParts(new Date());

    return weekdaysFromSunday[new Date(Date.UTC(Number(year), Number(month) - 1, Number(day))).getUTCDay()];
};

// 요일을 묶은 글자. 월요일 ~ 금요일은 평일, 토요일과 일요일은 주말, 7일 모두는 매일, 그 밖에는 요일 첫 글자 (월, 월~수)
const formatDayGroup = (days) => {
    const dayGroup = days.join();
    if (dayGroup === [Weekday.MON, Weekday.TUE, Weekday.WED, Weekday.THU, Weekday.FRI].join()) return '평일';
    if (dayGroup === [Weekday.SAT, Weekday.SUN].join()) return '주말';
    if (days.length === 7) return '매일';

    // FormatWeekday 문구(월요일)의 첫 글자가 요일 한 글자다
    const firstDay = FormatWeekday[days[0]].charAt(0);
    return days.length === 1 ? firstDay : `${firstDay}~${FormatWeekday[days[days.length - 1]].charAt(0)}`;
};

/*
 * 센터 요일별 시간 8줄(CenterHour)을 한 줄 글자로 줄인다 (평일 09:00 - 21:00, 토 10:00 - 18:00). 자세히보기 전화 줄 아래 상담 가능 시간 (02-D)
 * 월요일부터 일요일까지 시간이 같은 이어진 요일을 묶고, 휴무인 요일과 공휴일 줄은 뺀다. 모두 휴무면 빈 글자다
 */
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

// 센터 자세히보기의 주소, 시간, 전화 줄 [{key, title, description}] (회원앱 자세히보기 시트, 대표 웹 센터 미리보기)
// center 는 CenterResource 모양 {address, contact, today_hour, hours, consultation_hours} 이다
// 시간 줄은 오늘 운영 시간과 휴무 요일, 전화 줄 아래 문구는 상담 시간으로 만든다 (02-D). 전화는 센터 대표 전화가 없으면(nullable) 줄을 그리지 않고, 상담 시간이 모두 휴무면 전화 아래 문구가 없다
//   대표 웹 미리보기는 상담 시간을 따로 받아서, 받기 전이나 받지 못했을 때(consultation_hours null)도 전화 아래 문구가 없다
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

// 시간 입력칸 글자를 HH:MM 모양으로 맞춘다. 숫자만 남기고(최대 4자리) 두 자리 뒤에 : 를 넣는다
// 예: '930' → '93:0', '0930' → '09:30', 'ab:cd' → ''. 시간 범위(24시, 60분)와 시작, 끝 순서는 검사하지 않는다
export const formatTimeText = (text) => {
    const digits = text.replace(/\D/g, '').slice(0, 4);
    return digits.length > 2 ? `${digits.slice(0, 2)}:${digits.slice(2)}` : digits;
};

// 'HH:MM' 시각을 0시부터 센 분으로 바꾼다 (07:30 → 450, 24:00 → 1440). 트레이너 시간표 칸 자리, 예약 끝 시각 계산에 쓴다
export const getMinutesOfDay = (time) => {
    const [hour, minute] = time.split(':').map(Number);

    return hour * 60 + minute;
};

// 0시부터 센 분을 'HH:MM' 으로 쓴다 (450 → 07:30, 1440 → 24:00)
export const formatMinutesOfDay = (minutes) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

// 'YYYY-MM-DD' 날짜를 offset 일 옮긴 날짜 (트레이너 시간표의 월요일부터 7일). 적힌 날짜로 만든 UTC 날짜로 세서 실행 환경 시간대에 따라 바뀌지 않는다
export const addDays = (date, offset) => {
    const [year, month, day] = date.split('-').map(Number);

    return new Date(Date.UTC(year, month - 1, day + offset)).toISOString().slice(0, 10);
};

// 'YYYY-MM-DD' 모양이고 달력에 있는 날짜인지 ('2026-02-30' 은 아니다). 주소로 받은 날짜를 날짜 계산에 넘기기 전에 본다
export const isDateText = (text) => Regex.DATE.test(text) && addDays(text, 0) === text;

// 'YYYY-MM-DD' 날짜가 든 주의 월요일 'YYYY-MM-DD' (대표 상담 신청 캘린더의 월 ~ 일). addDays 와 같이 적힌 날짜로 센다
export const getWeekStartDate = (date) => {
    const [year, month, day] = date.split('-').map(Number);
    const weekdayIndex = new Date(Date.UTC(year, month - 1, day)).getUTCDay();

    return addDays(date, -((weekdayIndex + 6) % 7));
};

// 대표 웹 금액 '₩42,650,000' (결제 내역, 환불 모달, 설정 헬스장 상품). 값이 없으면(응답 필드가 바뀐 경우) 오류가 나게 0 으로 바꾸지 않는다
export const formatWon = (amount) => `₩${amount.toLocaleString()}`;

// 결제 방식 '카드 일시불', '카드 3개월', '현금', '계좌이체', '간편결제' (대표 웹 결제 내역, 관리자 결제). 할부 개월(installment_months)은 카드만 있고 0 은 일시불이다
export const formatPaymentMethod = (payment) => {
    if (payment.method !== PaymentMethod.CARD) return FormatPaymentMethod[payment.method];

    return `${FormatPaymentMethod[PaymentMethod.CARD]} ${payment.installment_months > 0 ? `${payment.installment_months}개월` : '일시불'}`;
};

// PT 상품 가격 문구 (예약 옵션 카드, 예약 일정 아래 띠). 0원(무료 체험)은 무료다
export const formatPtProductPrice = (price) => (price === 0 ? '무료' : `${formatNumber(price)}원`);

// 예약 일정과 예약 변경 화면의 날짜, 시간 고르기. days: 시간 칸 API 의 [{date, slots}], selectedDate, selectedTime: 고른 날짜와 시각 (고르기 전 null)
// 다시 받은 칸에서 고른 날짜가 마감이거나 고른 시각이 없으면 고르지 않은 것으로 본다. 다회권 기간 밖의 날은 서버가 칸 없이 내려 준다 (정해야할것 연동-29)
export const getScheduleSelection = (days, selectedDate, selectedTime) => {
    const selectedDay = days.find(day => day.date === selectedDate && day.slots.length > 0);
    const times = selectedDay ? selectedDay.slots : [];
    const availableTime = times.includes(selectedTime) ? selectedTime : null;

    return {selectedDay, times, availableTime, hasSchedule: selectedDay !== undefined && availableTime !== null};
};

// PT 예약 신청이나 수업의 예정 시간 (19:00 - 20:00). 자정에 끝나면 예약확정 시트처럼 24:00 이다. Figma 의 긴 줄표는 - 로 쓴다 (정해야할것 연동-6)
// schedule: scheduled_started_at, scheduled_ended_at 이 있는 신청(PtBookingResource)이나 수업(LessonResource)
export const formatBookingTimeRange = (schedule) => `${formatTime(schedule.scheduled_started_at)} - ${formatSameDayEndTime(schedule.scheduled_started_at, schedule.scheduled_ended_at)}`;

// PT 예약 신청의 상품과 1회 시간 (PT 1회권, 60분). Figma 의 가운뎃점은 쉼표로 쓴다 (정해야할것 연동-6)
export const formatBookingProduct = (ptBooking) => `${ptBooking.product_name}, ${ptBooking.lesson_minutes}분`;

// 회원이 PT 예약을 취소하거나 시간을 바꾼 뒤 다시 받을 쿼리. 신청내역, 트레이너 시간표와 시간 칸, 트레이너 목록 카드의 다음 예약 가능 시간(next_slots),
// 예약 옵션(무료 체험, 다회권 남은 횟수), 마이피티 수업, 회원권 정보의 남은 이용권, 알림의 다가오는 일정이 바뀐다 (07 회원 예약 변경과 취소)
// 예약 변경 화면의 신청 한 건과 시간 칸(['pt-booking'], ['pt-booking-slots'])은 넣지 않는다. 그 화면을 떠나기 전에 다시 받으면 바꿀 수 없게 된 신청이라 거절 알림이 뜬다 (staleTime 0 이라 다시 열면 새로 받는다)
// 시간표와 시간 칸의 키는 트레이너 id 를 붙이므로 앞부분으로 무효화한다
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

// API 실패가 서버의 그 거절 문구(403 failed)인지. 그 문구일 때만 알림 대신 모달을 띄우는 곳(예약 시간 충돌, 회원권 없음)이 쓴다. 응답이 없는 실패(오프라인)는 아니다
// 같은 문구를 axios 설정 skipAlertMessages 에도 넣어야 알림이 같이 뜨지 않는다
export const isRejectedWith = (error, message) => error.response !== undefined && error.response.status === 403 && error.response.data.message === message;

// API 실패가 없는 항목(404)인지. 없는 항목을 다시시도 화면 대신 화면이나 알림으로 안내하는 곳(SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG)이 쓴다. 응답이 없는 실패(오프라인)는 아니다
export const isNotFoundError = (error) => error.response !== undefined && error.response.status === 404;

// API 실패가 응답이 없거나(오프라인, 인터넷이 안 되는 와이파이) 서버 오류(5xx)인지. 잠시 뒤 다시 보내면 될 수 있는 실패다 (비콘 체크인 AppBeaconCheckIn 의 다시 보내기)
export const isNetworkOrServerError = (error) => error.response === undefined || error.response.status >= 500;

// pathname 이 prefix 자체이거나 그 아래 경로인지 (/pt 는 /pt, /pt/consult 와 맞고 /ptx 와는 맞지 않는다)
export const isPathUnder = (pathname, prefix) => pathname === prefix || pathname.startsWith(prefix + '/');

// 주소가 속한 화면 묶음의 가드(AUTH_GUARDS 키). 트레이너앱(/trainer), 대표 웹(/owner), 관리자(/admin) 밖은 회원앱(api)이다
export const getGuardByPathname = (pathname) => {
    if (isPathUnder(pathname, '/trainer')) return 'trainer';
    if (isPathUnder(pathname, '/owner')) return 'owner';
    if (isPathUnder(pathname, '/admin')) return 'admin';
    return 'api';
};

// 지금 주소가 속한 화면 묶음의 홈
// 오류 화면, 없는 주소 화면(RootErrorNotice)처럼 어느 화면 묶음에서 열릴지 모르는 화면이 [홈으로] 와 돌아갈 기록이 없을 때 갈 곳을 정할 때 쓴다
export const getHomePathByPathname = (pathname) => AUTH_GUARDS[getGuardByPathname(pathname)].homePath;

// CSS 색 값을 소문자 #rrggbb 로 맞춘다. rgb() 와 #rgb, #rrggbb 를 바꾸고, 그 밖의 값(이름 색, 반투명 색)은 앞뒤 공백을 지운 소문자로 돌려준다
// 브라우저는 style 의 색을 rgb(217, 54, 43) 로 읽고 저장된 본문에도 그렇게 남아서, 색 목록(#d9362b)과 견줄 때 쓴다
export const toHexColor = (value) => {
    const color = String(value).trim().toLowerCase();
    const rgbMatch = color.match(/^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/);
    if (rgbMatch) return '#' + rgbMatch.slice(1).map(component => Number(component).toString(16).padStart(2, '0')).join('');
    const shortHexMatch = color.match(/^#([0-9a-f])([0-9a-f])([0-9a-f])$/);
    if (shortHexMatch) return '#' + shortHexMatch.slice(1).map(digit => digit + digit).join('');
    return color;
};

// 공지 본문 에디터의 글자 색 목록(EDITOR_TEXT_COLORS)에 있는 색인지. InputEditor 가 받는 색과 EditorContent 가 그리는 색이다
export const isEditorTextColor = (value) => EDITOR_TEXT_COLORS.some((color) => color.value === toHexColor(value));

// 이 사이트 안에 지금 화면 앞으로 돌아갈 기록이 있는지 (브라우저에서만 부른다)
// history.length 는 탭 전체 기록 수라 앞으로 가기 기록과 다른 사이트 기록도 센다. Navigation API(navigation.canGoBack)가 있는 브라우저는 그것으로 보고, 없으면 history.length 로 본다
export const hasBackHistory = () => window.navigation?.canGoBack ?? window.history.length > 1;

// 지금 화면에 쓰는 쿼리 중 staleTime 이 지난 것을 다시 받는다 (앱 복귀 때. 회원앱 AppResumeRefetch, 트레이너앱 TrainerUserSync)
// 오래됐다는 표시(isStale)는 staleTime 이 지날 때 타이머가 바꾼다. 앱이 백그라운드에 있는 동안 밀린 타이머가 먼저 돌 수 있게 한 차례 미룬 뒤 거른다
// 이미 받는 중인 쿼리는 다시 보내지 않고 그 요청을 기다린다 (cancelRefetch: false)
export const refetchStaleActiveQueries = (queryClient) => {
    window.setTimeout(() => queryClient.refetchQueries({type: 'active', stale: true}, {cancelRefetch: false}), 0);
};

// 화면 주소에 빈 값('')이 아닌 검색 조건만 쿼리로 붙인다. 운동추가와 기구 라이브러리가 서로 오갈 때 검색어, 부위를 넘긴다
export const getHrefWithSearchParams = (path, params) => {
    const queryString = new URLSearchParams(Object.entries(params).filter(([, value]) => value !== '')).toString();
    return queryString === '' ? path : `${path}?${queryString}`;
};

// 휴대폰 키보드를 내린다. 키보드의 검색(엔터)으로 검색한 뒤 결과 목록이 키보드에 가리지 않게 부른다 (브라우저에서만 부른다)
// 키보드는 입력칸에 초점이 있는 동안 떠 있어서, 초점을 가진 요소에서 초점을 뺀다
export const closeKeyboard = () => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
};

// 센터 체크인 QR 이 담는 주소 (비콘이 없는 센터만 쓴다, 사용자 지시 12-11). 휴대폰 카메라로 찍어도 회원 웹 체크인 화면이 열리고 그 화면이 바로 체크인한다 (사용자 지시 11-30)
// origin: 회원 웹 주소의 출처 (대표 웹과 회원 웹이 같은 서버라 대표 웹의 window.location.origin), checkInCode: 센터 체크인 QR 코드 값
export const getCheckInQrUrl = (origin, checkInCode) => `${origin}${CHECK_IN_PATH}?${new URLSearchParams({[CHECK_IN_CODE_PARAM]: checkInCode})}`;

// 찍은 QR 글자에서 체크인 QR 코드 값을 꺼낸다. 체크인 QR 주소가 아니면(다른 QR, 주소가 아닌 글자) null
// QR 은 무엇이든 담을 수 있어 주소로 읽을 수 없는 글자도 온다. 그때 new URL 이 던지는 오류는 '체크인 QR 이 아님' 이라는 결과라 null 로 바꾼다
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
