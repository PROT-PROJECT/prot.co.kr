import axiosInstance from "@/lib/util/axiosInstance";

// 카카오, Apple 로그인 (Spring 서버). result 가 signed_in 이면 user, token 이 같이 오고, agree_required 면 signup_ticket 이 온다
const socialAuthApi = {
    // provider: 'kakao' | 'apple'. {code, redirect_uri, nonce?, name?} 또는 동의한 뒤 {signup_ticket, agrees}
    signIn(provider, params = {}, config = {}) {
        return axiosInstance.post(`/api/social/${provider}`, params, config);
    },

    // 내 계정에 연결된 간편 로그인. {providers: ['KAKAO', 'APPLE']}
    links(config = {}) {
        return axiosInstance.get("/api/social/links", config);
    },

    // 로그인한 계정에 잇는다. {code, redirect_uri, nonce?} 또는 {signup_ticket}
    link(provider, params = {}, config = {}) {
        return axiosInstance.post(`/api/social/${provider}/link`, params, config);
    },

    unlink(provider, config = {}) {
        return axiosInstance.delete(`/api/social/${provider}/link`, config);
    },

    // 탈퇴한 소셜 계정 복구 (restore_ticket)
    restore(params = {}, config = {}) {
        return axiosInstance.post("/api/social/restore", params, config);
    },

    // 번호 없는 계정에 문자 인증을 마친 번호를 저장한다 (contact, name?). 그 번호의 계정이 이미 있으면 result 가 link_required 다
    saveContact(params = {}, config = {}) {
        return axiosInstance.post("/api/users/me/contact", params, config);
    },

    // 방금 만든 계정의 소셜 연결을 기존 계정으로 옮기고 그 계정으로 로그인한다 (link_ticket)
    mergeContact(params = {}, config = {}) {
        return axiosInstance.post("/api/users/me/contact/merge", params, config);
    },
}
export default socialAuthApi;
