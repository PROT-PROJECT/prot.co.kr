// 트레이너는 카카오, Apple 을 처음 쓸 때 휴대폰 번호로 로그인(가입)한 뒤에 계정을 잇는다 (트레이너 계정은 번호가 필수다)
// 돌아온 화면(SocialSignInResult)이 서버의 link_ticket(10분)을 여기 두고, 번호 로그인, 복구, 가입이 성공하면 linkPendingTrainerSocial 이 쓴다
import trainerAuthApi from "@/lib/api/trainer/trainerAuthApi";
import {BACKGROUND_REQUEST_CONFIG} from "@/lib/util/constants";
import {showAlert} from "@/lib/util/dialog";

const storageKey = 'prot-trainer-social-link';
const linkTimeoutMs = 10000;

const readPendingTrainerLink = () => JSON.parse(sessionStorage.getItem(storageKey) ?? 'null');

export const savePendingTrainerLink = (provider, linkTicket) => sessionStorage.setItem(storageKey, JSON.stringify({provider, linkTicket}));

export const getPendingTrainerProvider = () => readPendingTrainerLink()?.provider ?? null;

export const clearPendingTrainerLink = () => sessionStorage.removeItem(storageKey);

// useAuth.login 앞에서 부른다. 로그인하면 곧 화면을 옮겨 요청이 끊기고, 로그인한 뒤의 401 은 로그인을 지운다
// 토큰 쿠키가 아직 없어 새 토큰을 직접 싣는다. 잇지 못해도 로그인은 계속하고 안내만 한다
export const linkPendingTrainerSocial = async (token) => {
    const pending = readPendingTrainerLink();
    if (!pending) return;
    clearPendingTrainerLink();

    try {
        await trainerAuthApi.socialLink({link_ticket: pending.linkTicket}, {...BACKGROUND_REQUEST_CONFIG, timeout: linkTimeoutMs, headers: {Authorization: `Bearer ${token}`}});
    } catch (error) {
        await new Promise(resolve => showAlert({title: '간편 로그인을 연결하지 못했어요', description: error.response?.data?.message ?? '로그인은 됐어요. 다음에 다시 시도해 주세요.', onClose: resolve}));
    }
};
