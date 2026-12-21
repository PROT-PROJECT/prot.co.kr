import {BEACON_CHECK_IN_OWNER_NOTICE, getCenterBeacon} from "@/lib/util/beacon";
import {OWNER_DASHBOARD_PATH} from "@/lib/util/constants";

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
            body: '회원 추가 버튼으로 기존 회원을 등록해주세요. 등록한 회원을 선택하고 일괄 연동 버튼을 누르면 PROT 앱 연동 요청 문자가 발송돼요.',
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

export const getTaskDoneMap = (center, membershipProducts) => ({
    gymInfo: center.photo_imgs.length > 0,
    membership: membershipProducts.length > 0,
    trainer: center.trainers_count > 0,
    user: center.users_count > 0,
    checkInBeacon: getCenterBeacon(center) !== null,
    tossPayments: center.toss_client_key !== null,
});

const guideAutoStartTaskKeys = ['gymInfo', 'membership', 'trainer', 'user'];

export const shouldAutoStartGuide = (taskDoneMap) => guideAutoStartTaskKeys.some(key => !taskDoneMap[key]);

export const startGuideShownCookieName = 'owner_start_guide_shown';

export const getGuideSeenStorageKey = (ownerId) => `owner_guide_seen:${ownerId}`;

export const getStartGuideHiddenStorageKey = (centerId) => `owner_start_guide_hidden:${centerId}`;
