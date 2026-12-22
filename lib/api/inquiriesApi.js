import axiosInstance from "@/lib/util/axiosInstance";

// 문의/건의와 문의내역 (14)
const inquiriesApi = {
    // 헬스장 카드와 헬스장변경 시트의 센터
    centers(params = {}, config = {}) {
        return axiosInstance.get("/api/inquiries/centers", {...config, params: params});
    },

    summary(params = {}, config = {}) {
        return axiosInstance.get("/api/inquiries/summary", {...config, params: params});
    },

    index(params = {}, config = {}) {
        return axiosInstance.get("/api/inquiries", {...config, params: params});
    },

    store(params = {}, config = {}) {
        return axiosInstance.post("/api/inquiries", params, config);
    },
}
export default inquiriesApi;
