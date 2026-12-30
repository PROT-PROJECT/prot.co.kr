// 카카오, Apple 로그인 페이지로 보내고 돌아온 값을 확인한다 (SDK 없이 주소 이동만 한다)
// 키가 없는 환경에서는 버튼을 그리지 않는다. 앱 웹뷰에서는 capacitor.config.ts 의 allowNavigation 에 로그인 주소가 있어야 앱 안에서 열린다
export const SOCIAL_PROVIDERS = {
    apple: {
        name: 'Apple',
        clientId: process.env.NEXT_PUBLIC_APPLE_CLIENT_ID,
        authorizeUrl: 'https://appleid.apple.com/auth/authorize',
        // 이름, 이메일을 받으려면 form_post 여야 한다. 받는 곳은 app/(user)/sign-in/apple/route.js
        params: {response_mode: 'form_post', scope: 'name'},
        // 회원은 확인된 이메일이 같으면 기존 계정에 잇는다 (서버). 트레이너는 번호 로그인으로 이어서 받지 않는다
        memberParams: {scope: 'name email'},
    },
    kakao: {
        name: '카카오',
        clientId: process.env.NEXT_PUBLIC_KAKAO_REST_API_KEY,
        authorizeUrl: 'https://kauth.kakao.com/oauth/authorize',
        params: {},
    },
};

export const LAST_PROVIDER_KEY = 'prot-last-social';

const storageKey = (provider) => `prot-social-${provider}`;

export const getRedirectUri = (provider) => `${window.location.origin}/sign-in/${provider}`;

// 트레이너앱의 요청은 state 로 구분한다. 돌아오는 주소는 회원앱과 같고(콘솔 등록), 취소하거나 저장해 둔 값이 없어도 state 는 돌아온다
const trainerStatePrefix = 'trainer.';

export const isTrainerState = (state) => String(state).startsWith(trainerStatePrefix);

// link: 로그인한 계정에 잇는 요청 (마이 > 로그인 연결). 돌아온 화면이 로그인 대신 연결을 부른다
// contact: 번호 로그인의 '가입된 정보가 없어요' 에서 온 경우 인증한 번호. 돌아온 로그인의 계정에 저장한다. 이번 왕복(state)에만 쓴다
export const startSocialLogin = (provider, {link = false, trainer = false, contact = null} = {}) => {
    const {clientId, authorizeUrl, params, memberParams} = SOCIAL_PROVIDERS[provider];
    const state = `${trainer ? trainerStatePrefix : ''}${crypto.randomUUID()}`;
    const nonce = crypto.randomUUID();
    // redirect: 로그인 첫 화면 주소에 실린 로그인 뒤 갈 곳. 돌아온 화면(SocialSignInResult)이 주소에 다시 싣는다
    const redirect = new URLSearchParams(window.location.search).get('redirect');
    sessionStorage.setItem(storageKey(provider), JSON.stringify({state, nonce, link, redirect, contact}));

    const query = new URLSearchParams({...params, ...(trainer ? {} : memberParams), response_type: 'code', client_id: clientId, redirect_uri: getRedirectUri(provider), state, ...(provider === 'apple' ? {nonce} : {})});
    // scope 의 빈칸은 %20 으로 보낸다 (값 속의 + 는 %2B 라 바뀌지 않는다)
    window.location.assign(`${authorizeUrl}?${query.toString().replaceAll('+', '%20')}`);
};

// 내가 보낸 요청이 돌아온 것인지(state) 확인하고 nonce 를 돌려준다. 아니면 null. 한 번만 쓴다
export const takeSocialRequest = (provider, state) => {
    const saved = JSON.parse(sessionStorage.getItem(storageKey(provider)) ?? 'null');
    sessionStorage.removeItem(storageKey(provider));

    return saved && saved.state === state ? saved : null;
};
