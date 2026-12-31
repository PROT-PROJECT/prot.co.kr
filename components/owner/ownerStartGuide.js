import {BEACON_CHECK_IN_OWNER_NOTICE, getCenterBeacon} from "@/lib/util/beacon";
import {OWNER_DASHBOARD_PATH} from "@/lib/util/constants";

// 대표 웹 시작 가이드 (사용자 지시 12-11). 새 센터 대표가 운영 전에 해야 할 설정 6가지를
// 대시보드 위쪽 시작 가이드 카드(DashboardStartGuideCard)에 할 일로 보여주고, 기본 설정이 남은 센터의 대표가 처음 대시보드를 열 때 코치마크(OwnerGuideTour)로 화면을 옮겨가며 그 설정 자리를 하나씩 짚는다
// 토스페이먼츠는 가입 신청 뒤 심사가 끝나야 키가 나와서, 코치마크를 닫은 뒤에도 키를 등록할 때까지 카드에 할 일로 남긴다
// 체크인은 비콘 등록으로 안내한다 (사용자 지시 12-14). 비콘이 없는 센터가 쓰는 체크인 QR 은 시작 가이드에 넣지 않고 설정의 체크인 QR 카드에만 있다 (SettingsCheckInQrCard)
// Figma 에 시안이 없어 기존 대표 웹 부품으로 새로 만든 화면이다 (퍼블리싱 결정 대표웹.md "Figma 없이 만든 화면", 정해야할것 대표-17)
// 코치마크가 짚는 요소에는 data-owner-guide 속성에 아래 target 값을 붙인다. 같은 값을 여러 요소에 붙이면 그 요소들을 함께 감싸 짚는다

// 할 일. 순서는 시작 가이드 카드의 칸 순서이고 코치마크도 이 순서로 짚는다
// key: 마쳤는지 고르는 이름(getTaskDoneMap), title: 카드 칸 제목이자 코치마크 말풍선 제목, description: 카드 칸 아래 글자, href: 카드 칸을 누르면 가는 주소
// guide: 코치마크 단계 (아래 ownerGuideSteps)
//   path: 그 단계를 보여줄 화면, target: 짚을 요소의 data-owner-guide 값, placement: 말풍선을 먼저 둘 쪽 (자리가 모자라면 다른 쪽에 둔다)
//   spotlightRadius: 밝게 남기는 자리의 모서리 (짚는 요소 모서리에 둘레 여백 8px 를 더한 값), body: 말풍선 설명
// 체크인 비콘, 토스페이먼츠 결제 칸은 설정 화면의 그 카드로 바로 내려가게 카드 id 를 주소에 붙인다
export const startGuideTasks = [
    {
        key: 'gymInfo',
        title: '헬스장 정보 입력',
        description: '헬스장 사진을 등록해주세요',
        href: '/owner/settings',
        guide: {
            path: '/owner/settings',
            target: 'gym-info',
            placement: 'right',
            spotlightRadius: 39,
            body: '로고, 헬스장 사진, 소개, 편의시설을 입력하고 변경사항 저장 버튼을 눌러주세요. 헬스장 사진과 편의시설은 회원앱 센터 정보에 표시돼요.',
        },
    },
    {
        key: 'membership',
        title: '회원권 상품 등록',
        description: '판매하는 정기 회원권을 등록해주세요',
        href: '/owner/settings/products',
        guide: {
            path: '/owner/settings/products',
            target: 'membership-add',
            placement: 'bottom',
            spotlightRadius: 25,
            body: '회원권 추가 버튼으로 판매하는 정기 회원권을 등록해주세요. 등록한 회원권은 회원앱 센터 정보에 표시되고, 회원 추가 때 선택할 수 있어요.',
        },
    },
    {
        key: 'trainer',
        title: '트레이너 초대',
        description: '트레이너에게 가입 코드를 공유해주세요',
        href: '/owner/trainers',
        guide: {
            path: '/owner/trainers',
            target: 'trainer-invite',
            placement: 'bottom',
            spotlightRadius: 20,
            body: '트레이너 초대 버튼을 누르면 헬스장 가입 코드가 표시돼요. 트레이너가 트레이너앱의 헬스장 추가에서 이 센터를 검색하고 코드를 입력하면 바로 등록돼요.',
        },
    },
    {
        key: 'user',
        title: '회원 등록',
        description: '기존 회원을 등록해주세요',
        href: '/owner/users',
        guide: {
            path: '/owner/users',
            target: 'user-add',
            placement: 'bottom',
            spotlightRadius: 18,
            body: '회원 추가 버튼으로 기존 회원을 등록해주세요. 등록한 회원을 선택하고 일괄 연동 버튼을 누르면 정보 제공에 동의한 회원은 바로 연동되고, 앱에 가입하지 않은 회원에게는 연동 요청 문자를 보낼 수 있어요.',
        },
    },
    {
        key: 'checkInBeacon',
        title: '체크인 비콘 등록',
        description: '헬스장 비콘 정보를 등록해주세요',
        href: '/owner/settings#check-in-beacon',
        guide: {
            path: '/owner/settings',
            target: 'check-in-beacon',
            placement: 'bottom',
            spotlightRadius: 39,
            body: `헬스장에 비콘을 두고 체크인 비콘 카드에서 비콘의 UUID와 Major를 등록해주세요. ${BEACON_CHECK_IN_OWNER_NOTICE}`,
        },
    },
    {
        key: 'tossPayments',
        title: '토스페이먼츠 결제 신청',
        description: '가입 신청 후 키를 등록해주세요',
        href: '/owner/settings#toss-payments',
        guide: {
            path: '/owner/settings',
            target: 'toss-payments',
            placement: 'bottom',
            spotlightRadius: 39,
            body: '회원앱에서 PT 결제를 받으려면 가입 신청 버튼으로 토스페이먼츠에 가입해주세요. 심사가 끝나면 토스페이먼츠 개발자센터에서 확인한 키를 키 등록 버튼으로 입력하시면 돼요.',
        },
    },
];

// 코치마크 단계. 첫 단계는 대시보드의 시작 가이드 카드이고, 이어서 할 일 순서대로 그 설정 자리를 짚는다
export const ownerGuideSteps = [
    {
        title: '시작 가이드',
        path: OWNER_DASHBOARD_PATH,
        target: 'start-guide',
        placement: 'bottom',
        spotlightRadius: 26,
        body: `센터 운영 전에 해야 할 설정 ${startGuideTasks.length}가지를 순서대로 안내해드릴게요. 설정을 마친 항목은 시작 가이드에 체크로 표시되고, 모두 마치면 시작 가이드가 사라져요.`,
    },
    ...startGuideTasks.map(task => ({title: task.title, ...task.guide})),
];

// 할 일마다 마쳤는지 (key: 마쳤으면 true)
// center: 대표 지금 센터 정보(GET /api/owner/center), membershipProducts: 지금 센터 회원권 상품 전체(숨긴 상품 포함)
//   헬스장 정보는 회원앱 센터 정보의 사진(photo_imgs)이 있으면 마친 것으로 본다. 운영 시간은 가입할 때 만들어지고, 소개는 회원앱에 표시되지 않는다
//   트레이너는 상태와 상관없는 소속 수(trainers_count), 회원은 명부 수(users_count)다 (왼쪽 메뉴 숫자와 같다)
//   체크인 비콘은 대표가 설정에서 등록했거나 관리자가 관리자 웹에서 입력했으면 마친 것으로 본다
export const getTaskDoneMap = (center, membershipProducts) => ({
    gymInfo: center.photo_imgs.length > 0,
    membership: membershipProducts.length > 0,
    trainer: center.trainers_count > 0,
    user: center.users_count > 0,
    checkInBeacon: getCenterBeacon(center) !== null,
    tossPayments: center.toss_client_key !== null,
});

// 코치마크를 저절로 띄울지 정하는 할 일. 이 가운데 남은 것이 있는 센터에서만 저절로 띄운다 (shouldAutoStartGuide)
// 비콘 없이 체크인 QR 을 쓰는 센터와 토스페이먼츠 결제를 받지 않는 센터가 있어서 체크인 비콘, 토스페이먼츠 결제는 뺀다
// 이미 운영 중인 센터(헬스장 정보, 회원권, 트레이너, 회원이 있는 센터)의 대표에게는 코치마크가 저절로 뜨지 않고, 남은 설정은 시작 가이드 카드로 알린다
const guideAutoStartTaskKeys = ['gymInfo', 'membership', 'trainer', 'user'];

// taskDoneMap: getTaskDoneMap 결과
export const shouldAutoStartGuide = (taskDoneMap) => guideAutoStartTaskKeys.some(key => !taskDoneMap[key]);

// 이 브라우저에서 마지막으로 대시보드를 그릴 때 시작 가이드 카드가 보였는지 남기는 쿠키 (보였으면 있다)
// 대시보드 페이지(서버)가 읽어서, 카드가 보이던 브라우저는 받기 전부터 같은 크기의 스켈레톤을 그려 아래 카드가 밀리지 않게 한다
export const startGuideShownCookieName = 'owner_start_guide_shown';

// 기기(localStorage)에 남기는 값의 키 (useLocalStorageValue)
// 코치마크를 끝까지 보거나 건너뛴 날. 대표 계정마다 남겨서 지점을 추가해도 다시 띄우지 않는다
export const getGuideSeenStorageKey = (ownerId) => `owner_guide_seen:${ownerId}`;

// 시작 가이드 카드를 닫은 날. 지점마다 남긴다
export const getStartGuideHiddenStorageKey = (centerId) => `owner_start_guide_hidden:${centerId}`;
