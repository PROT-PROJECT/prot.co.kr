// 간편 로그인을 계정에 잇는 티켓
// 지금 잇지 못하는 카카오, Apple 계정의 티켓을 sessionStorage 에 두었다가, 어떤 방법으로든 로그인(복구, 가입)에 성공하면 그 계정에 붙인다 (useAuth.login)
//   트레이너: 처음 쓰는 카카오, Apple 은 번호 로그인 뒤에 잇는다 (link_ticket). 회원: 약관 동의 화면의 '이미 쓰던 계정이 있어요' (signup_ticket)
import socialAuthApi from "@/lib/api/socialAuthApi";
import trainerAuthApi from "@/lib/api/trainer/trainerAuthApi";
import {BACKGROUND_REQUEST_CONFIG} from "@/lib/util/constants";
import {showAlert} from "@/lib/util/dialog";
import {SOCIAL_PROVIDERS} from "@/lib/util/socialLogin";

const GUARD_LINKS = {
    api: {
        storageKey: 'prot-social-link',
        link: ({provider, ticket}, config) => socialAuthApi.link(provider, {signup_ticket: ticket}, config),
        linkedAlert: (name) => ({title: `${name} 로그인을 연결했어요`, description: `다음부터 ${name}로도 이 계정에 로그인돼요.`}),
        // 서버 문구(다른 계정에 연결된 계정, 만료 등)를 보여 주고, 어디서 보면 되는지 붙인다
        failedAlert: (name, error) => {
            const message = error.response?.data?.message;
            return {title: `${name} 로그인을 연결하지 못했어요`, description: message ? `${message} 마이 > 로그인 연결에서 확인할 수 있어요.` : '마이 > 로그인 연결에서 다시 연결할 수 있어요.'};
        },
    },
    trainer: {
        storageKey: 'prot-trainer-social-link',
        link: ({ticket}, config) => trainerAuthApi.socialLink({link_ticket: ticket}, config),
        failedAlert: (name, error) => ({title: '간편 로그인을 연결하지 못했어요', description: error.response?.data?.message ?? '로그인은 됐어요. 다음에 다시 시도해 주세요.'}),
    },
};

// useAuth.login 앞에서는 토큰 쿠키가 아직 없어 받은 토큰을 직접 싣는다. 로그인한 뒤의 401 은 로그인을 지우고, 화면을 옮기면 요청이 끊긴다
export const tokenRequestConfig = (token) => ({...BACKGROUND_REQUEST_CONFIG, timeout: 10000, headers: {Authorization: `Bearer ${token}`}});

const readPendingLink = (guard) => JSON.parse(sessionStorage.getItem(GUARD_LINKS[guard].storageKey) ?? 'null');

export const savePendingLink = (guard, provider, ticket) => sessionStorage.setItem(GUARD_LINKS[guard].storageKey, JSON.stringify({provider, ticket}));

export const getPendingProvider = (guard) => readPendingLink(guard)?.provider ?? null;

export const clearPendingLink = (guard) => {
    if (GUARD_LINKS[guard]) sessionStorage.removeItem(GUARD_LINKS[guard].storageKey);
};

// provider: 간편 로그인으로 들어왔으면 그 공급자. 같은 공급자면 이을 것이 없다
// 잇지 못해도 로그인은 계속하고 안내만 한다
export const linkPendingSocial = async (guard, token, provider) => {
    const links = GUARD_LINKS[guard];
    const pending = links ? readPendingLink(guard) : null;
    if (!pending) return;
    clearPendingLink(guard);
    if (pending.provider === provider) return;
    const {name} = SOCIAL_PROVIDERS[pending.provider];

    try {
        await links.link(pending, tokenRequestConfig(token));
        if (links.linkedAlert) await showAlert(links.linkedAlert(name));
    } catch (error) {
        await showAlert(links.failedAlert(name, error));
    }
};
