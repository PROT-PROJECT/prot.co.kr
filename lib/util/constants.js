import {AccountStatus, ConversationReportStatus} from "@/enums/statuses";
import {AdminRole} from "@/enums/types";

// 로컬 API 호출 토스트(ApiDebugToast) 유지 시간(ms). 0 으로 두면 토스트를 아예 띄우지 않는다 (기록도 남기지 않는다)
export const API_DEBUG_TOAST_DURATION = 0;

// 이 프론트의 운영 주소 (끝에 / 를 붙이지 않는다). www.prot.co.kr 은 고객의 소개 사이트라 이 프론트가 아니다
// app/robots.js 는 이 주소의 호스트로 들어온 요청에만 검색 봇을 들인다. 화면은 모두 noindex 라 들어온 봇도 검색 결과에는 올리지 않는다 (NOINDEX_ROBOTS)
export const SITE_URL = 'https://app.prot.co.kr';

// 브라우저 탭 제목과 링크 미리보기(카카오톡 등)에 쓰는 사이트 이름과 설명. 설명은 고객 소개 사이트(www.prot.co.kr)의 공유 설명 문구다
export const SITE_NAME = 'PROT';
export const SITE_DESCRIPTION = 'PT 예약부터 운동 기록까지, PROT 하나로';
// 화면마다 정한 제목 뒤에 사이트 이름을 붙인다 (예: 앱 설치 - PROT)
export const TITLE_TEMPLATE = `%s - ${SITE_NAME}`;
// 모든 화면의 meta robots. 회원앱, 트레이너앱, 대표 웹, 관리자 웹 모두 검색엔진에 내보내지 않는다 (사용자 지시 12-11)
export const NOINDEX_ROBOTS = {index: false, follow: false};

// 회원앱 스토어 주소. 안드로이드, iOS 모두 스토어에 있는 예전 앱 프로티(com.prot.member, App Store 앱 번호 6808687241)를 이어 쓴다
// 회원앱 설치 안내 화면(/install)이 휴대폰 종류에 따라 이 주소로 보낸다. Play 스토어 주소는 회원앱을 출시하기 전까지 열리지 않는다
export const USER_APP_STORE_URLS = {
    android: 'https://play.google.com/store/apps/details?id=com.prot.member',
    ios: 'https://apps.apple.com/kr/app/id6808687241',
};

export const APP_INSTALL_PATH = '/install';

export const APP_INSTALL_CENTER_PARAM = 'center';

export const CENTER_APP_STAT_PERIOD_DAYS = [7, 30];

export const CENTER_APP_STAT_MIN_MEMBER_COUNT = 5;

export const SUPPORT_KAKAO_URL = null;

// 회원앱, 트레이너앱 하단 탭바로 화면을 옮길 때 두 화면이 겹치며 바뀌는 전환(0.3초)을 쓸지 (lib/util/tabTransition, 사용자 지시 11-25)
// false 로 두면 전환 없이 바로 바뀐다. 앱은 서버에 배포한 화면을 띄우므로 웹 배포만으로 앱에도 적용된다
export const TAB_TRANSITION_ENABLED = true;

// 대표 웹 서비스 이용약관, 개인정보처리방침 주소. 로그인 전에 여는 화면이라 보호 경로(AUTH_GUARDS.owner.protectedPaths)에 넣지 않는다
export const OWNER_TERMS_PATH = '/owner/policy/terms';
export const OWNER_PRIVACY_PATH = '/owner/policy/privacy';

// 회원앱, 트레이너앱 약관 화면 주소. 로그인 전에도 열리고(AUTH_GUARDS 의 protectedPaths 에 넣지 않는다), 개인정보 처리방침은 스토어에 적는 주소다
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

// 고객센터 이메일과 전화. 약관과 개인정보처리방침에 적고, 전화는 회원앱, 트레이너앱 마이의 고객센터 시트(SupportMenuButton)에도 쓴다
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

// 대표 웹 약관이 가리키는 고객 소개 사이트. 이 저장소가 아니라 고객이 관리한다
export const PROT_WEBSITE_URL = 'https://www.prot.co.kr';

// 대표 웹(PROT Admin) 대시보드 주소. 대표 웹의 홈이라 로그인, 센터 가입 완료 뒤와 오류 화면의 [홈으로] 가 이 화면으로 간다
export const OWNER_DASHBOARD_PATH = '/owner/dashboard';

// 대표 웹 요금 결제 화면 주소 (설정의 요금 결제 탭). 센터가 프로티에 내는 월 이용요금의 카드 등록, 결제, 해지, 결제 내역이다 (고객 답 12-14)
// 이용요금을 결제하지 않아 이용할 수 없는 센터의 대표는 어느 화면을 열어도 이 화면으로 온다 (OwnerUsageGuard)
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

// 관리자 목록 검색어 최대 길이 (백엔드 관리자 FormRequest 의 word max:500. 센터 회원, 대화 목록은 max:50 이라 NAME_SEARCH_WORD_MAX_LENGTH 를 쓴다)
export const ADMIN_SEARCH_WORD_MAX_LENGTH = 500;

/*
 * 로그인 주체(가드)별 설정. 사용자와 관리자는 로그인 정보를 따로 두어 동시에 로그인할 수 있다.
 * 사용자 정보는 redux-persist 로 localStorage 에 두고(app/store.js), 토큰은 서버에서 도는 proxy 도 읽어야 해서 가드마다 다른 쿠키에 둔다.
 * userKey, tokenKey: app 슬라이스에서 사용자 정보와 토큰을 담는 키
 * tokenCookie: 토큰 쿠키 이름. proxy 는 이 쿠키가 있는지로 로그인 여부를 본다
 * protectedPaths: 로그인해야 들어갈 수 있는 경로. loginPath 는 이 안에 있어도 열어 둔다
 * homePath: 로그인 후 돌아갈 주소(redirect)가 없을 때 보낼 화면
 */
export const AUTH_GUARDS = {
    api: {
        userKey: 'user',
        tokenKey: 'token',
        tokenCookie: 'token',
        // 로그인하지 않았으면 번호 화면(/sign-in)이 아니라 로그인 첫 화면으로 보낸다. 트레이너앱도 같다 (LoginLanding)
        loginPath: '/',
        homePath: '/home',
        // 회원 API(UserMiddleware)를 부르는 회원앱 화면. 첫 화면(/, 온보딩과 스플래쉬), 로그인, 회원가입, 약관, 오류 화면은 로그인 전에 연다
        // 센터 선택(/sign-up/center)은 회원가입으로 계정이 생긴 뒤 고르는 화면이라 로그인해야 한다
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
    // 트레이너앱 (trainer 가드, /api/trainer). 같은 번호로 회원 계정도 가질 수 있어 회원과 따로 로그인한다. 로그인, 가입 화면은 로그인 전에 연다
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
    // 대표 웹 (owner 가드, /api/owner). 헬스장 코드와 비밀번호로 로그인하는 대표 계정(owners)이라 회원, 트레이너와 따로 로그인한다
    // 로그인, 센터 가입 1, 2단계, 비밀번호 찾기는 로그인 전에 연다. 코드 발급 완료는 가입 응답으로 로그인한 뒤 연다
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

// 회원앱 화면의 회원 API, 트레이너앱 화면의 트레이너 API 가 응답 없이 실패했을 때 axiosInstance 가 window 에 보내는 이벤트 이름. NetworkErrorOverlay 가 받아 네트워크오류 화면을 띄운다
export const APP_NETWORK_ERROR_EVENT = 'app-network-error';

// 네트워크오류 화면의 [다시 시도]. React Query 밖에서 내 정보를 받는 곳(Splash, CenterGuard, TrainerUserSync)이 듣는다
export const APP_NETWORK_RETRY_EVENT = 'app-network-retry';

export const APP_SESSION_EXPIRED_EVENT = 'app-session-expired';

// 이용요금을 결제하지 않아 이용할 수 없는 센터의 대표 API 를 서버가 거절하는 문구 (백엔드 UsableCenterMiddleware::PAYMENT_REQUIRED_MESSAGE)
// axiosInstance 가 이 문구면 알림 대신 아래 이벤트를 window 에 보내고, OwnerUsageGuard 가 받아 지금 센터 정보를 다시 받은 뒤 요금 결제 화면으로 보낸다
export const CENTER_PAYMENT_REQUIRED_MESSAGE = '이용요금을 결제한 뒤 이용하실 수 있습니다.';
export const OWNER_PAYMENT_REQUIRED_EVENT = 'owner-payment-required';

// 회원 API 가 지금 센터가 없을 때 거절하는 문구 (백엔드 Center::NOT_SELECTED_MESSAGE)
// axiosInstance 가 이 문구면 알림 대신 아래 이벤트를 window 에 보내고, CenterGuard 가 받아 내 정보를 다시 받은 뒤 센터가 없으면 센터 선택으로 보낸다
// 저장된 내 정보에 이용이 끝난 헬스장이 남아 화면을 먼저 그린 때다. 센터 선택 화면이 이유를 알려서 알림이 겹치지 않게 한다
export const CENTER_NOT_SELECTED_MESSAGE = '선택한 헬스장이 없습니다.';
export const USER_CENTER_NOT_SELECTED_EVENT = 'user-center-not-selected';

// 회원앱, 트레이너앱에서 푸시를 눌러 그 화면으로 옮기기 직전에 AppPushNotifications 가 window 에 보내는 이벤트 이름
// 앱을 열 때 저절로 다른 화면으로 옮기는 화면(회원앱 첫 화면 Splash)은 이 이벤트를 받으면 옮기지 않는다. 늦게 옮기면 푸시가 연 화면을 덮는다
export const APP_PUSH_OPEN_EVENT = 'app-push-open';

// PT 예약 신청, 예약 변경에서 고른 시간이 그 사이 마감됐을 때 서버가 거절하는 문구 (백엔드 PtBooking::NOT_FREE_TIME_MESSAGE). 이 문구면 알림 대신 예약 시간 충돌 모달을 띄운다
// 내가 같은 시간에 신청한 예약이 있는 경우(USER_SCHEDULE_OVERLAPPED_MESSAGE)는 모달 문구('다른 회원이 먼저 예약했거나')와 맞지 않아 알림 그대로 둔다
export const PT_BOOKING_NOT_FREE_TIME_MESSAGE = '예약할 수 없는 시간입니다. 다른 시간을 골라 주세요.';

export const PT_CANCEL_HOURS_OPTIONS = [1, 2, 3, 6, 12, 24, 48];

export const DELETED_PT_BOOKING_NOTICE = '삭제된 예약 신청이에요';

// 토스페이먼츠 결제창을 구매자가 닫았을 때의 오류 코드. PC 결제창(iframe)은 결제위젯 requestPayment 가 USER_CANCEL 로 끝나고, 모바일은 failUrl 에 PAY_PROCESS_CANCELED 를 붙여 돌아온다
// 구매자가 스스로 그만둔 것이라 알리지 않는다 (TossPaymentSheet, BookingScheduleForm)
export const TOSS_USER_CANCEL_CODE = 'USER_CANCEL';
export const TOSS_CARD_REJECTED_CODE = 'REJECT_CARD_PAYMENT';
export const TOSS_PAYMENT_CANCELED_CODES = ['PAY_PROCESS_CANCELED', TOSS_USER_CANCEL_CODE];

// 토스페이먼츠 가입 신청 주소 (프로티 가입 주소). 센터는 이 주소로 토스페이먼츠에 가입해야 프로티의 하위 가맹점이 된다 (사용자 결정 12-11, 대표 웹 설정의 토스페이먼츠 결제 카드)
export const TOSS_SIGNUP_URL = 'https://onboarding.tosspayments.com/registration/entry/prot?utm_source=prot&utm_medium=hosting';

// 대표 웹에서 등록하는 토스페이먼츠 키의 앞부분 (백엔드 CenterTossKey::CLIENT_KEY_PREFIX, SECRET_KEY_PREFIX). 회원앱 결제창(결제위젯)을 띄우는 주문서형, 결제창형 연동 키의 라이브 키만 받는다
// 어느 서버에서나 같다. 로컬과 개발서버는 등록한 키를 쓰지 않고 .env 의 토스 테스트 키로 결제해서 테스트 키를 받지 않는다 (사용자 지시 12-11)
export const TOSS_CLIENT_KEY_PREFIX = 'live_gck_';
export const TOSS_SECRET_KEY_PREFIX = 'live_gsk_';

// 현장 결제 할부 개월 (백엔드 Payment::INSTALLMENT_MONTHS). 0 은 일시불이고 카드만 고를 수 있다 (정해야할것 11-N, 대표 웹 회원 추가, 수정 모달)
export const PAYMENT_INSTALLMENT_MONTHS = [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

// 휴대폰 인증을 마치지 않았거나 확인한 인증이 30분이 지났을 때 서버가 거절하는 문구 (백엔드 ContactVerification::REQUIRED_MESSAGE)
// 대표 웹 센터 가입 계정 만들기가 이 문구면 1단계로 돌아가 인증번호를 다시 받게 한다
export const CONTACT_VERIFICATION_REQUIRED_MESSAGE = '휴대폰 인증을 완료해 주세요.';

// 대표 웹 표에서 값이 없는 칸 글자 (회원 관리 회원권, 담당 트레이너, 방문 수, 공지 게시일, 결제 트레이너). Figma 글자 그대로다
export const EMPTY_CELL_LABEL = '—';

// 회원, 트레이너 이름 검색어 최대 길이 (서버 word max:50. 트레이너앱 회원 목록, 대표 회원 관리, 트레이너 관리, 트레이너 회원 리스트, 머리줄 회원/트레이너 검색). 넘기면 서버가 422 로 거절한다
export const NAME_SEARCH_WORD_MAX_LENGTH = 50;

// 트레이너 이름 최대 길이 (서버 name max:50. 트레이너 가입, 대표 트레이너 정보 수정)
export const TRAINER_NAME_MAX_LENGTH = 50;

// 센터 이름, 주소 최대 길이와 사업자 등록번호 자리 수 (서버 Owner\AuthRequest 가입, Owner\CenterRequest 지점 추가와 정보 수정. 센터 가입 1단계, 지점 추가 모달, 설정 헬스장 정보)
export const CENTER_NAME_MAX_LENGTH = 50;
export const CENTER_ADDRESS_MAX_LENGTH = 255;
export const BUSINESS_NUMBER_LENGTH = 10;

// 회원앱 트레이너 목록 정렬 (GET /api/trainers 의 order_by, 백엔드 TrainerController). 첫 항목이 기본값이다
// 만족 회원 많은순은 수업에 만족한 회원 수(satisfied_user_count)가 많은 순이다 (Figma 검색필터 1:8069 수정본, 후기 많은순에서 바뀜)
// 모두 지금 센터 트레이너라 가까운 거리순은 두지 않는다 (정해야할것 06-3)
export const TRAINER_SORT_OPTIONS = [
    {value: 'satisfied_user_count', label: '만족 회원 많은순'},
    {value: 'next_slot', label: '가까운 시간순'},
];

export const DEFAULT_TRAINER_SORT = TRAINER_SORT_OPTIONS[0].value;

// 트레이너 경력 구간 (career_range, 백엔드 TrainerProfile::CAREER_RANGES). 회원앱 검색필터와 관리자 트레이너 프로필 목록이 같이 쓴다. 경력 전체는 값을 보내지 않는다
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

// 휴대폰 로그인 응답의 result (백엔드 AuthenticatesByContact). 회원앱, 트레이너앱 로그인이 같이 쓴다
// 이 두 값이 아니면 탈퇴한 계정(withdrawn)이고 회원앱 로그인만 준다
export const SIGN_IN_SIGNED_IN = 'signed_in';
export const SIGN_IN_NOT_REGISTERED = 'not_registered';

// 다음 우편번호 서비스 스크립트 (주소 검색. 키 없이 쓴다). useAddress(대표 웹 설정 헬스장 정보, 대표 가입), InputAddress 가 불러온다
export const DAUM_POSTCODE_SCRIPT_URL = 'https://t1.kakaocdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js';

// 카카오 지도 Web(JavaScript) SDK. 키(appkey)는 환경변수 NEXT_PUBLIC_KAKAO_MAP_KEY 이고, autoload=false 로 불러와 kakao.maps.load 뒤에 쓴다 (lib/util/kakaoMap.js 의 loadKakaoMaps)
export const KAKAO_MAP_SDK_URL = 'https://dapi.kakao.com/v2/maps/sdk.js';

// 카카오 지도 URL (지도, 길찾기, 검색 바로가기. apis.map.kakao.com/web/guide 의 지도 URL). PC 는 웹 지도로, 휴대폰은 카카오맵 앱 연결 페이지(applink.map.kakao.com)로 간다 (lib/util/kakaoMap.js 의 getKakaoMapDirectionsUrl)
export const KAKAO_MAP_LINK_URL = 'https://map.kakao.com/link';

// 센터 주소로 지도 좌표를 찾지 못했을 때 저장 뒤 띄우는 알림 (findCenterLocation. 대표 가입, 설정 헬스장 정보)
export const CENTER_LOCATION_MISSING_ALERT = {
    title: '지도 위치를 찾지 못했어요',
    description: '주소로 헬스장 위치를 찾지 못해 회원앱 지도에 위치가 보이지 않아요. 설정의 헬스장 정보에서 [주소 검색] 으로 주소를 다시 넣고 저장해주세요.',
};

// 기기 위치를 받지 못했을 때 띄우는 알림 (getDeviceLocation. 길찾기 내 위치로 이동, 센터 고르기 내 주변보기)
export const DEVICE_LOCATION_FAILED_ALERT = {
    title: '내 위치를 확인하지 못했어요',
    description: '기기 설정이나 브라우저에서 위치 권한을 허용했는지 확인해주세요.',
};

// 알림 설정에서 푸시 알림 허용을 켰는데 기기 알림 권한을 거절했거나 전에 거절한 기기일 때 띄우는 알림 (registerPush. 회원앱, 트레이너앱 알림 설정)
export const PUSH_PERMISSION_DENIED_ALERT = {
    title: '기기 알림이 꺼져있어요',
    description: '기기 설정에서 PROT 알림을 켜야 푸시 알림을 받을 수 있어요.',
};

// 알림 설정에서 푸시 알림 허용을 켤 때 기기 알림 권한 확인이나 알림 채널 만들기가 실패했을 때 띄우는 알림 (registerPush. 회원앱, 트레이너앱 알림 설정)
export const PUSH_SETUP_FAILED_ALERT = {
    title: '기기 알림을 설정하지 못했어요',
    description: '잠시 뒤 다시 시도해주세요.',
};

// PT 상품 상품명, 보조문구 최대 글자 수 (서버 PtProductRequest name, subtitle max:50. 트레이너앱 PT 상품 모달, 대표 웹 PT 상품 모달)
export const PT_PRODUCT_TEXT_MAX_LENGTH = 50;

// PT 상품 레슨 횟수, 1회당 시간, 유효 기간 최대 자릿수 (서버 max:999 라 3자리. 트레이너앱 PT 상품 모달, 대표 웹 PT 상품 모달)
export const PT_PRODUCT_COUNT_MAX_LENGTH = 3;

// 대표 웹 상담 신청 확인 패널에서 다른 곳에서 먼저 수락, 반려한 신청을 처리하려 할 때 서버가 거절하는 문구 (백엔드 Consultation::ALREADY_ANSWERED_MESSAGE)
// 이 문구면 알림 뒤 목록을 다시 받고 패널을 닫는다
export const CONSULTATION_ALREADY_ANSWERED_MESSAGE = '이미 처리한 상담 신청입니다.';

// 체크인 입장에서 살아 있는 회원권, PT 이용권이 없을 때 서버가 거절하는 문구 (백엔드 CheckIn::NO_MEMBERSHIP_MESSAGE). 이 문구면 알림 대신 회원권 없음 모달을 띄운다
export const CHECK_IN_NO_MEMBERSHIP_MESSAGE = '등록된 회원권이 없어요';

// 센터 체크인 QR 이 담는 주소의 화면과 파라미터 (/check-in?check_in_code=). 비콘이 없는 센터만 쓴다. 대표 웹 설정이 QR 을 만들고, 회원 체크인 화면이 찍은 QR 이나 휴대폰 카메라로 연 주소에서 값을 읽는다 (사용자 지시 11-30, 12-11)
export const CHECK_IN_PATH = '/check-in';

export const CHECK_IN_CODE_PARAM = 'check_in_code';

// 사용자가 누르지 않고 화면 뒤에서 보내는 요청의 axios 설정. 실패해도 오류 화면, 알림, 세션 만료 모달을 띄우지 않는다 (기기 푸시 토큰 등록)
// 세션 만료 모달까지 막는 것은 회원앱 첫 화면 스플래쉬가 토큰이 무효(401)면 모달 없이 온보딩을 보여주기 때문이다 (Splash 의 skipRedirect)
export const BACKGROUND_REQUEST_CONFIG = {skipErrorPage: true, skipAlert: true, skipRedirect: true};

// 화면 뒤에서 보내지만 401 은 다른 요청처럼 세션 만료 모달을 띄우는 요청의 axios 설정 (토큰 재발급 AppTokenRenewal, 앱 복귀 때 내 정보 받기 AppResumeRefetch)
// 실패해도 오류 화면, 알림을 띄우지 않고 다음 때에 다시 보낸다. BACKGROUND_REQUEST_CONFIG 와는 401 일 때만 다르다
//   axios 는 401 이면 그 가드의 로그인 정보를 지운다. 모달 없이 지우면 회원 화면은 CenterGuard 가 그리지 않아 빈 화면에 남는다 (다른 탭에서 로그아웃하고 돌아온 탭 등)
export const BACKGROUND_REQUEST_HANDLING_401_CONFIG = {...BACKGROUND_REQUEST_CONFIG, skipRedirect: false};

// 없는 항목(404)을 다시시도 화면으로 보내지 않고 화면이 직접 안내하는 요청의 axios 설정 (지운 게시글, 지운 PT 예약 신청과 그 신청에 누른 버튼, 센터에서 삭제된 회원, 탈퇴한 트레이너). 404 인지는 isNotFoundError 로 본다
// 응답이 없거나 서버 오류(5xx)일 때는 그대로 오류 화면으로 간다 (axiosInstance 의 skipNotFoundPage)
export const SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG = {skipNotFoundPage: true};

// 화면이 보고 있는 센터 id 를 싣는 요청 헤더 (백엔드 Center::REQUEST_HEADER). 회원, 트레이너, 대표 API 는 이 센터로 일한다 (00 공통 규칙 지금 센터)
export const CENTER_ID_HEADER = 'X-Center-Id';

export const CLIENT_PLATFORM_HEADER = 'X-Client-Platform';

export const CENTER_SELECT_PATH = '/sign-up/center';

// 트레이너앱 헬스장 추가의 첫 화면(헬스장 추가 · 검색). 센터를 고른 뒤 그 센터의 초대 코드를 넣는다 (사용자 지시 12-07)
// 헬스장 관리의 헬스장 추가하기, 트레이너 홈의 헬스장 추가, 트레이너 가입 직후가 이 화면으로 온다. 이 주소 아래가 헬스장 추가 흐름이다 (useExitFlow)
export const TRAINER_GYM_ADD_PATH = '/trainer/mypage/gyms/add';

// 트레이너앱 헬스장 추가 · 코드 입력. 검색에서 고른 센터를 ?center_id= 로 붙여 연다
export const TRAINER_GYM_CODE_PATH = `${TRAINER_GYM_ADD_PATH}/code`;

// 트레이너앱 지난 수업 기록 (작성할 수업 선택). 홈 오늘의 일정 [지난 수업 기록], 예약 시간이 지났어요 모달의 [지난 수업 기록]이 연다
export const LESSON_RECORDS_PATH = '/trainer/lessons/records';

// 지난 수업 일지 작성. 이 주소 아래 /{수업 id}/exercises 가 운동 추가, /{수업 id}/exercises/sets 가 세트 설정이다 (작성 중인 값은 records/write/layout.jsx 가 같이 둔다)
export const LESSON_RECORD_WRITE_PATH = `${LESSON_RECORDS_PATH}/write`;

// 회원앱 회원탈퇴 화면. 마이와, 이용이 끝난 헬스장의 안내(UnavailableCenterNotice)에서 간다
export const WITHDRAW_PATH = '/mypage/withdraw';

// 지금 센터가 없어도 여는 회원앱 로그인 화면 (AUTH_GUARDS.api.protectedPaths 중). 가입 흐름에서 센터를 고르기 전에 지나는 닉네임작성과 센터 선택(길찾기 포함), 회원탈퇴다
//   다니던 헬스장의 PROT 이용이 끝나고 다닐 다른 헬스장이 없는 회원도 탈퇴할 수 있게 회원탈퇴를 연다 (고객 답 12-14)
// 나머지 로그인 화면은 센터를 고른 뒤에 쓰는 화면이라 CenterGuard 가 센터 선택으로 보낸다. 대부분 회원 API 가 지금 센터를 요구해 없으면 '선택한 헬스장이 없습니다.' 를 낸다
//   알림, 알림 설정, 채팅 설정은 지금 센터를 요구하지 않지만 같이 막는다 (정해야할것 연동-35)
export const CENTER_OPTIONAL_PATHS = [CENTER_SELECT_PATH, '/sign-up/nickname', WITHDRAW_PATH];

// 회원앱 첫 화면(온보딩). 저장된 로그인이 없으면 스플래쉬 없이 보이고, 회원 탈퇴(해지하기) 뒤와 로그인, 회원가입의 뒤로가기(돌아갈 기록이 없을 때)에 간다
export const ONBOARDING_PATH = '/';

// 사진 파일 입력칸(input type="file")의 accept. 백엔드가 받는 사진 형식(Image::UPLOAD_EXTENSIONS)과 같다 (회원 대화 사진)
export const IMAGE_UPLOAD_ACCEPT = '.jpg,.jpeg,.png,.gif,.webp';

// 공지 본문 에디터(InputEditor)의 글자 색 목록. 서식 줄 색 고르기에 맨 앞의 기본 색(색 지우기)과 함께 보이고, label 은 색 버튼의 aria-label 이다
// 게시글(두 앱, 대표 웹 미리보기)은 밝은 화면(#fcfcfc 바탕)과 다크 화면(#141414 바탕)에서 같은 색으로 보여서, 두 바탕 모두와 명암비 3 이상인 중간 밝기 색만 둔다
//   대표 웹 글 칸 바탕(흰색, 다크 #242424)과도 3 이상이다. 빨강은 디자인 토큰 brand cta accessible 이다
//   두 바탕 모두와 4.5(작은 글자 기준) 이상인 색은 없어서(두 바탕 사이에서 낼 수 있는 가장 큰 값이 약 4.2) 큰 글자 기준인 3 으로 골랐다
//   Quill 기본 색 목록의 검정, 흰색, 옅은 색은 한쪽 화면에서 글자가 보이지 않았다. 목록 밖의 색은 에디터가 받지 않고 EditorContent 가 그리지 않는다 (12-11)
export const EDITOR_TEXT_COLORS = [
    {value: '#d9362b', label: '빨강'},
    {value: '#cc6600', label: '주황'},
    {value: '#008a00', label: '초록'},
    {value: '#1a73e8', label: '파랑'},
    {value: '#8b5cf6', label: '보라'},
    {value: '#757575', label: '회색'},
];

export const WEEKLY_GOAL_DAYS = 3;

// 회원 닉네임 최대 글자 수 (백엔드 UserRequest@update nickname max:20). 가입 흐름 닉네임작성과 마이 닉네임 수정 모달이 같이 쓴다
export const NICKNAME_MAX_LENGTH = 20;

// 예약, 상담을 받는 기간(오늘부터 며칠). 서버 Availability::BOOKING_DAYS, Dates.BOOKING_DAYS 와 같게 둔다
export const BOOKING_DAYS = 14;

export const MESSAGE_MAX_LENGTH = 1000;

// 후기(리뷰)와 답글 최대 글자 수 (백엔드 Review::MAX_LENGTH). 관리자 리뷰 수정이 쓴다
export const REVIEW_MAX_LENGTH = 500;

// 수업일지 오늘 총평 최대 글자 수 (백엔드 LessonJournal::REVIEW_MAX_LENGTH). 수업일지 작성, 수정과 지난 수업 일지 작성이 같이 쓴다
export const LESSON_JOURNAL_REVIEW_MAX_LENGTH = 300;

// 수업일지 외부 링크 주소 최대 길이 (백엔드 LessonJournal::LINK_URL_MAX_LENGTH)
export const LESSON_JOURNAL_LINK_URL_MAX_LENGTH = 2048;

// 트레이너 소개 최대 글자 수 (백엔드 TrainerProfile::INTRODUCTION_MAX_LENGTH). 프로필 편집 소개 칸과 저장하기가 같이 쓴다
export const TRAINER_INTRODUCTION_MAX_LENGTH = 200;

// 트레이너 자격증 이름, 발행처 최대 글자 수 (백엔드 TrainerCertificate::NAME_MAX_LENGTH, ISSUER_MAX_LENGTH). 프로필 편집 자격증 시트 입력칸이 쓴다
export const CERTIFICATE_NAME_MAX_LENGTH = 50;
export const CERTIFICATE_ISSUER_MAX_LENGTH = 50;

// 코칭 메모 최대 글자 수 (백엔드 TrainerUser::COACHING_MEMO_MAX_LENGTH, 트레이너앱 회원 상세의 코칭 메모 시트)
export const COACHING_MEMO_MAX_LENGTH = 1000;

export const NOTICE_DELETE_CONFIRM = {title: '게시글을 삭제할까요?', description: '삭제한 게시글은 회원 앱에서 더 이상 보이지 않습니다.', confirmLabel: '삭제하기', cancelLabel: '취소'};

// 화면 모드 (회원앱, 트레이너앱 마이와 대표 웹 설정의 화면 모드, lib/util/themeMode.js). 기기 설정이 기본이고, 라이트나 다크를 고르면 그 값을 html 의 data-theme 에 넣는다
// public/css/tailwind.css 의 dark:, light: 변형과 RootErrorNotice.module.css 가 data-theme 의 light, dark 를 글자 그대로 본다
export const THEME_MODE_SYSTEM = 'system';
export const THEME_MODE_LIGHT = 'light';
export const THEME_MODE_DARK = 'dark';

// 화면 모드를 고르는 칸. 앱 마이의 화면 모드 시트(ThemeModeMenuButton)와 대표 웹 설정의 화면 모드 카드(SettingsThemeModeCard)가 같이 쓴다
export const THEME_MODE_OPTIONS = [
    {value: THEME_MODE_SYSTEM, label: '기기 설정'},
    {value: THEME_MODE_LIGHT, label: '라이트 모드'},
    {value: THEME_MODE_DARK, label: '다크 모드'},
];
