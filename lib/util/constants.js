import {AccountStatus, ConversationReportStatus} from "@/enums/statuses";
import {AdminRole} from "@/enums/types";

export const API_DEBUG_TOAST_DURATION = 0;

export const SITE_URL = 'https://app.prot.co.kr';

export const SITE_NAME = 'PROT';
export const SITE_DESCRIPTION = 'PT 예약부터 운동 기록까지, PROT 하나로';
export const TITLE_TEMPLATE = `%s - ${SITE_NAME}`;
export const NOINDEX_ROBOTS = {index: false, follow: false};

export const USER_APP_STORE_URLS = {
    android: 'https://play.google.com/store/apps/details?id=com.prot.member',
    ios: 'https://apps.apple.com/kr/app/id6808687241',
};

export const APP_INSTALL_PATH = '/install';

export const APP_INSTALL_CENTER_PARAM = 'center';

export const CENTER_APP_STAT_PERIOD_DAYS = [7, 30];

export const CENTER_APP_STAT_MIN_MEMBER_COUNT = 5;

export const SUPPORT_KAKAO_URL = null;

export const TAB_TRANSITION_ENABLED = true;

export const OWNER_TERMS_PATH = '/owner/policy/terms';
export const OWNER_PRIVACY_PATH = '/owner/policy/privacy';

export const USER_POLICY_PATH = '/policy';
export const TRAINER_POLICY_PATH = '/trainer/policy';
export const USER_PRIVACY_PATH = `${USER_POLICY_PATH}/privacy`;
export const USER_ACCOUNT_DELETION_PATH = `${USER_POLICY_PATH}/account-deletion`;
export const TRAINER_PRIVACY_PATH = `${TRAINER_POLICY_PATH}/privacy`;

export const CHECK_IN_REWARD_PATH = '/check-in/reward';
export const POINT_HISTORY_PATH = '/mypage/points';
export const POINT_EXCHANGE_PATH = `${POINT_HISTORY_PATH}/exchange`;
export const USER_COUPONS_PATH = '/mypage/coupons';

export const COUPON_EXCHANGE_STATES = {AVAILABLE: 'available', SHORTAGE: 'shortage', UNAVAILABLE: 'unavailable'};

export const USER_COUPON_TABS = [
    {key: 'available', label: '사용 가능', emptyNotice: '사용할 수 있는 쿠폰이 없어요'},
    {key: 'used', label: '사용 완료', emptyNotice: '사용한 쿠폰이 없어요'},
    {key: 'expired', label: '만료', emptyNotice: '만료된 쿠폰이 없어요'},
];

// 탈퇴 회원의 출석 보관 (기간은 서버 설정값 CHECK_IN_RETENTION_DAYS 와 맞춘다). 연결 동의 화면과 처리방침이 같이 쓴다
export const CHECK_IN_RETENTION_NOTICE = '탈퇴한 회원의 출석 기록은 복구 기간 7일이 지난 뒤 이름과 입장·퇴장 일시만 따로 옮기고, 옮긴 때부터 365일이 지나면 정기 삭제합니다(자동 퇴장 처리한 시각은 남기지 않습니다). 헬스장 명부에 남기는 마지막 방문일은 방문한 날부터 365일이 지나면 정기 삭제합니다.';

export const CENTER_SHARING_DETAILS = [
    ['이용 목적', '회원명부에서 회원 확인, 회원권과 PT 이용권 조회, 회원이 신청한 예약, 상담, 출석 등 이 센터 서비스 제공과 문의 답변'],
    ['처음 연결할 때 제공하는 항목', '이름, 휴대전화번호. 이 센터의 기존 회원명부와 연결하거나 새로 회원으로 등록합니다.'],
    ['연결 후 해당 기능을 이용하면서 제공하는 항목', '이 센터로 접수한 PT 예약과 상담의 일시, 운동 목적과 직접 적은 요청 사항, 출석 일시, 거래 확인에 필요한 상품, 금액, 결제 상태, 이 센터에 보낸 메시지와 문의, 첨부한 사진과 파일'],
    ['보유 및 이용 기간', '이 센터와의 회원 관계가 끝날 때까지 이용합니다. 법령에 따라 보관해야 하는 거래기록 등은 그 법령에서 정한 기간 동안 따로 보관합니다. ' + CHECK_IN_RETENTION_NOTICE],
];

export const PROT_EMAIL = 'contact@prot.co.kr';
export const PROT_PHONE = '070-5236-4827';
export const PROT_KAKAO_CHAT_URL = 'https://pf.kakao.com/_xfsGkX/chat';

export const PROT_COMPANY_NAME = '프로티';
export const PROT_CEO_NAME = '김주한';
export const PROT_BUSINESS_NUMBER = '772-04-03487';
export const PROT_ADDRESS = '경기도 시흥시 정왕동 1733-5 로얄퍼스트빌 902호';

export const PROT_SUPPORT_HOURS = '연중무휴 07:00~24:00';

export const POLICY_EFFECTIVE_DATE = '2027년 1월 6일';
// lib/policies 검토본의 시행일. 개인정보 처리방침은 아직 확인할 사실이 남아 예전 글과 예전 시행일을 그대로 둔다
export const REVIEWED_POLICY_EFFECTIVE_DATE = '2027년 1월 6일';

export const PROT_WEBSITE_URL = 'https://www.prot.co.kr';

export const OWNER_DASHBOARD_PATH = '/owner/dashboard';

export const OWNER_BILLING_PATH = '/owner/settings/billing';

const ADMIN_OPERATION_ROLES = [AdminRole.SUPER, AdminRole.GENERAL];
const ADMIN_SETTLEMENT_ROLES = [AdminRole.SUPER, AdminRole.SETTLEMENT];

// 본사 관리자 웹 왼쪽 메뉴. Figma 본사 시안의 순서다. 시안에 없는 화면은 아래 ADMIN_MENU_GROUPS 에 두고 메뉴의 '데이터 관리' 안에 묶는다
export const ADMIN_MAIN_MENU = [
    {label: '대시보드', href: '/admin/dashboard', icon: 'home', roles: [AdminRole.SUPER, AdminRole.GENERAL, AdminRole.SETTLEMENT]},
    {label: '센터 계약', href: '/admin/contracts', icon: 'document', roles: ADMIN_OPERATION_ROLES},
    {label: '문의 관리', href: '/admin/inquiries', also: ['/admin/access-requests'], icon: 'chat', roles: ADMIN_OPERATION_ROLES},
    {label: '신고 관리', href: '/admin/conversations', icon: 'flag', roles: ADMIN_OPERATION_ROLES, countUrl: `/api/admin/conversations?report_status=${ConversationReportStatus.PENDING}`, countLabel: '신고'},
    {label: '공지 관리', href: '/admin/hq-notices', icon: 'megaphone', roles: ADMIN_OPERATION_ROLES},
    {label: '유입 통계', href: '/admin/center-app-stats', icon: 'chart', roles: ADMIN_OPERATION_ROLES},
    {label: '고객센터', href: '/admin/support', icon: 'headset', roles: ADMIN_OPERATION_ROLES},
    {label: '계정 관리', href: '/admin/admins', also: ['/admin/terms'], icon: 'user', roles: [AdminRole.SUPER]},
];

export const ADMIN_MENU_GROUPS = [
    {
        key: 'account', label: '계정', roles: ADMIN_OPERATION_ROLES, items: [
            {label: '회원', href: '/admin/users', countUrl: `/api/admin/users?status=${AccountStatus.ACTIVE}`},
            {label: '트레이너', href: '/admin/trainers', countUrl: `/api/admin/trainers?status=${AccountStatus.ACTIVE}`},
            {label: '대표', href: '/admin/owners', countUrl: '/api/admin/owners'},
        ],
    },
    {
        key: 'center', label: '센터', roles: ADMIN_OPERATION_ROLES, items: [
            {label: '센터', href: '/admin/centers', countUrl: '/api/admin/centers'},
            {label: '이용요금 결제', href: '/admin/subscription-payments', roles: ADMIN_SETTLEMENT_ROLES},
            {label: '트레이너 소속', href: '/admin/center-trainers'},
            {label: '센터 회원', href: '/admin/center-users'},
            {label: '체크인', href: '/admin/check-ins'},
        ],
    },
    {
        key: 'product', label: '회원권과 PT', roles: ADMIN_OPERATION_ROLES, items: [
            {label: '회원권 상품', href: '/admin/membership-products'},
            {label: '회원권', href: '/admin/memberships'},
            {label: 'PT 상품', href: '/admin/pt-products'},
            {label: 'PT 이용권', href: '/admin/pt-tickets'},
            {label: '결제', href: '/admin/payments', roles: ADMIN_SETTLEMENT_ROLES},
        ],
    },
    {
        key: 'lesson', label: '수업과 상담', roles: ADMIN_OPERATION_ROLES, items: [
            {label: 'PT 예약', href: '/admin/pt-bookings'},
            {label: '수업', href: '/admin/lessons'},
            {label: '상담 신청', href: '/admin/consultations'},
        ],
    },
    {
        key: 'workout', label: '운동', roles: ADMIN_OPERATION_ROLES, items: [
            {label: '기구 라이브러리', href: '/admin/exercises'},
            {label: '루틴', href: '/admin/routines'},
        ],
    },
    {
        key: 'trainerProfile', label: '트레이너 프로필', roles: ADMIN_OPERATION_ROLES, items: [
            {label: '트레이너 프로필', href: '/admin/trainer-profiles'},
            {label: '자격증', href: '/admin/trainer-certificates'},
            {label: '리뷰', href: '/admin/reviews'},
        ],
    },
    {
        key: 'talk', label: '소통', roles: ADMIN_OPERATION_ROLES, items: [
            {label: '공지와 이벤트', href: '/admin/notices'},
        ],
    },
    {
        key: 'admin', label: '관리자', roles: [AdminRole.SUPER], items: [
            {label: '원문 열람 기록', href: '/admin/access-logs'},
        ],
    },
];

export const ADMIN_HOME_PATH = ADMIN_MAIN_MENU[0].href;

export const ADMIN_SEARCH_WORD_MAX_LENGTH = 500;

export const AUTH_GUARDS = {
    api: {
        userKey: 'user',
        tokenKey: 'token',
        tokenCookie: 'token',
        // 로그인하지 않았으면 번호 화면(/sign-in)이 아니라 로그인 첫 화면으로 보낸다. 트레이너앱도 같다 (LoginLanding)
        loginPath: '/',
        homePath: '/home',
        protectedPaths: [
            '/home',
            '/check-in',
            '/routine',
            '/workout',
            '/pt',
            '/trainers',
            '/news',
            '/notifications',
            '/messages',
            '/mypage',
            '/sign-up/center',
            '/sign-up/nickname',
            '/sign-up/trainer',
        ],
    },
    trainer: {
        userKey: 'trainer',
        tokenKey: 'trainerToken',
        tokenCookie: 'trainer_token',
        loginPath: '/trainer/login',
        homePath: '/trainer/home',
        protectedPaths: [
            '/trainer/home',
            '/trainer/schedule',
            '/trainer/users',
            '/trainer/lessons',
            '/trainer/messages',
            '/trainer/news',
            '/trainer/notifications',
            '/trainer/mypage',
        ],
    },
    owner: {
        userKey: 'owner',
        tokenKey: 'ownerToken',
        tokenCookie: 'owner_token',
        loginPath: '/owner/login',
        homePath: OWNER_DASHBOARD_PATH,
        protectedPaths: [
            OWNER_DASHBOARD_PATH,
            '/owner/consultations',
            '/owner/users',
            '/owner/trainers',
            '/owner/notices',
            '/owner/payments',
            '/owner/points',
            '/owner/pauses',
            '/owner/settlements',
            '/owner/settings',
            '/owner/sign-up/complete',
        ],
    },
    admin: {
        userKey: 'admin',
        tokenKey: 'adminToken',
        tokenCookie: 'admin_token',
        loginPath: '/admin/login',
        homePath: '/admin',
        protectedPaths: ['/admin'],
    },
};

export const APP_NETWORK_ERROR_EVENT = 'app-network-error';

// 네트워크오류 화면의 [다시 시도]. React Query 밖에서 내 정보를 받는 곳(Splash, CenterGuard, TrainerUserSync)이 듣는다
export const APP_NETWORK_RETRY_EVENT = 'app-network-retry';

export const APP_SESSION_EXPIRED_EVENT = 'app-session-expired';

export const CENTER_PAYMENT_REQUIRED_MESSAGE = '이용요금을 결제한 뒤 이용하실 수 있습니다.';
export const OWNER_PAYMENT_REQUIRED_EVENT = 'owner-payment-required';

export const CENTER_NOT_SELECTED_MESSAGE = '선택한 헬스장이 없습니다.';
export const USER_CENTER_NOT_SELECTED_EVENT = 'user-center-not-selected';

export const APP_PUSH_OPEN_EVENT = 'app-push-open';

export const PT_BOOKING_NOT_FREE_TIME_MESSAGE = '예약할 수 없는 시간입니다. 다른 시간을 골라 주세요.';

export const PT_CANCEL_HOURS_OPTIONS = [1, 2, 3, 6, 12, 24, 48];

export const DELETED_PT_BOOKING_NOTICE = '삭제된 예약 신청이에요';

export const TOSS_USER_CANCEL_CODE = 'USER_CANCEL';
export const TOSS_CARD_REJECTED_CODE = 'REJECT_CARD_PAYMENT';
export const TOSS_PAYMENT_CANCELED_CODES = ['PAY_PROCESS_CANCELED', TOSS_USER_CANCEL_CODE];

export const TOSS_SIGNUP_URL = 'https://onboarding.tosspayments.com/registration/entry/prot?utm_source=prot&utm_medium=hosting';

export const TOSS_CLIENT_KEY_PREFIX = 'live_gck_';
export const TOSS_SECRET_KEY_PREFIX = 'live_gsk_';

export const PAYMENT_INSTALLMENT_MONTHS = [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export const CONTACT_VERIFICATION_REQUIRED_MESSAGE = '휴대폰 인증을 완료해 주세요.';

export const EMPTY_CELL_LABEL = '—';

export const NAME_SEARCH_WORD_MAX_LENGTH = 50;

export const TRAINER_NAME_MAX_LENGTH = 50;

export const CENTER_NAME_MAX_LENGTH = 50;
export const CENTER_ADDRESS_MAX_LENGTH = 255;
export const BUSINESS_NUMBER_LENGTH = 10;

export const TRAINER_SORT_OPTIONS = [
    {value: 'satisfied_user_count', label: '만족 회원 많은순'},
    {value: 'next_slot', label: '가까운 시간순'},
];

export const DEFAULT_TRAINER_SORT = TRAINER_SORT_OPTIONS[0].value;

export const TRAINER_CAREER_RANGE_OPTIONS = [
    {value: 'one_to_three', label: '1-3년'},
    {value: 'four_to_seven', label: '4-7년'},
    {value: 'eight_or_more', label: '8년+'},
];

export const RECENT_REVIEW_COUNT = 2;

export const TOP_KEYWORD_COUNT = 3;

export const REVIEW_TAB_LABELS = {
    waiting: '답글 대기',
    replied: '답글 완료',
    private: '나만보기',
};

export const SIGN_IN_SIGNED_IN = 'signed_in';
export const SIGN_IN_NOT_REGISTERED = 'not_registered';

export const DAUM_POSTCODE_SCRIPT_URL = 'https://t1.kakaocdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js';

export const KAKAO_MAP_SDK_URL = 'https://dapi.kakao.com/v2/maps/sdk.js';

export const KAKAO_MAP_LINK_URL = 'https://map.kakao.com/link';

export const CENTER_LOCATION_MISSING_ALERT = {
    title: '지도 위치를 찾지 못했어요',
    description: '주소로 헬스장 위치를 찾지 못해 회원앱 지도에 위치가 보이지 않아요. 설정의 헬스장 정보에서 [주소 검색] 으로 주소를 다시 넣고 저장해주세요.',
};

export const DEVICE_LOCATION_FAILED_ALERT = {
    title: '내 위치를 확인하지 못했어요',
    description: '기기 설정이나 브라우저에서 위치 권한을 허용했는지 확인해주세요.',
};

export const PUSH_PERMISSION_DENIED_ALERT = {
    title: '기기 알림이 꺼져있어요',
    description: '기기 설정에서 PROT 알림을 켜야 푸시 알림을 받을 수 있어요.',
};

export const PUSH_SETUP_FAILED_ALERT = {
    title: '기기 알림을 설정하지 못했어요',
    description: '잠시 뒤 다시 시도해주세요.',
};

export const PT_PRODUCT_TEXT_MAX_LENGTH = 50;

export const PT_PRODUCT_COUNT_MAX_LENGTH = 3;

export const CONSULTATION_ALREADY_ANSWERED_MESSAGE = '이미 처리한 상담 신청입니다.';

export const CHECK_IN_NO_MEMBERSHIP_MESSAGE = '등록된 회원권이 없어요';

export const CHECK_IN_PATH = '/check-in';

export const CHECK_IN_CODE_PARAM = 'check_in_code';

export const BACKGROUND_REQUEST_CONFIG = {skipErrorPage: true, skipAlert: true, skipRedirect: true};

export const BACKGROUND_REQUEST_HANDLING_401_CONFIG = {...BACKGROUND_REQUEST_CONFIG, skipRedirect: false};

export const SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG = {skipNotFoundPage: true};

export const CENTER_ID_HEADER = 'X-Center-Id';

export const CLIENT_PLATFORM_HEADER = 'X-Client-Platform';

export const CENTER_SELECT_PATH = '/sign-up/center';

export const TRAINER_GYM_ADD_PATH = '/trainer/mypage/gyms/add';

export const TRAINER_GYM_CODE_PATH = `${TRAINER_GYM_ADD_PATH}/code`;

export const LESSON_RECORDS_PATH = '/trainer/lessons/records';

export const LESSON_RECORD_WRITE_PATH = `${LESSON_RECORDS_PATH}/write`;

export const WITHDRAW_PATH = '/mypage/withdraw';

export const CENTER_OPTIONAL_PATHS = [CENTER_SELECT_PATH, '/sign-up/nickname', WITHDRAW_PATH];

export const ONBOARDING_PATH = '/';

export const IMAGE_UPLOAD_ACCEPT = '.jpg,.jpeg,.png,.gif,.webp';

export const EDITOR_TEXT_COLORS = [
    {value: '#d9362b', label: '빨강'},
    {value: '#cc6600', label: '주황'},
    {value: '#008a00', label: '초록'},
    {value: '#1a73e8', label: '파랑'},
    {value: '#8b5cf6', label: '보라'},
    {value: '#757575', label: '회색'},
];

export const WEEKLY_GOAL_DAYS = 3;

export const NICKNAME_MAX_LENGTH = 20;

// 예약, 상담을 받는 기간(오늘부터 며칠). 서버 Availability::BOOKING_DAYS, Dates.BOOKING_DAYS 와 같게 둔다
export const BOOKING_DAYS = 14;

export const MESSAGE_MAX_LENGTH = 1000;

export const REVIEW_MAX_LENGTH = 500;

export const LESSON_JOURNAL_REVIEW_MAX_LENGTH = 300;

export const LESSON_JOURNAL_LINK_URL_MAX_LENGTH = 2048;

export const TRAINER_INTRODUCTION_MAX_LENGTH = 200;

export const CERTIFICATE_NAME_MAX_LENGTH = 50;
export const CERTIFICATE_ISSUER_MAX_LENGTH = 50;

export const COACHING_MEMO_MAX_LENGTH = 1000;

export const NOTICE_DELETE_CONFIRM = {title: '게시글을 삭제할까요?', description: '삭제한 게시글은 회원 앱에서 더 이상 보이지 않습니다.', confirmLabel: '삭제하기', cancelLabel: '취소'};

export const THEME_MODE_SYSTEM = 'system';
export const THEME_MODE_LIGHT = 'light';
export const THEME_MODE_DARK = 'dark';

export const THEME_MODE_OPTIONS = [
    {value: THEME_MODE_SYSTEM, label: '기기 설정'},
    {value: THEME_MODE_LIGHT, label: '라이트 모드'},
    {value: THEME_MODE_DARK, label: '다크 모드'},
];
