import axiosInstance from "@/lib/util/axiosInstance";

// 대표 고객센터: 본사 문의 채널 설정과 본사에 보낸 문의 (Spring 에만 있다. 없는 서버에서는 화면이 문의 칸을 숨긴다)
const optionalRead = {skipErrorPage: true, skipAlert: true};

const ownerSupportApi = {
    channels() {
        return axiosInstance.get("/api/owner/support-channels", optionalRead);
    },

    // center_id: 지점 (없으면 지금 지점)
    index(params = {}) {
        return axiosInstance.get("/api/owner/support-inquiries", {...optionalRead, params});
    },

    // center_id, type, title, content
    store(params = {}) {
        return axiosInstance.post("/api/owner/support-inquiries", params, {skipNotFoundPage: true});
    },
};

export default ownerSupportApi;
