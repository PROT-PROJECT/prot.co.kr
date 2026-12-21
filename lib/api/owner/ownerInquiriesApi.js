import axiosInstance from "@/lib/util/axiosInstance";

const ownerInquiriesApi = {
    summary(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/inquiries/summary", {...config, params: params});
    },

    index(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/inquiries", {...config, params: params});
    },

    show(inquiryId, params = {}, config = {}) {
        return axiosInstance.get(`/api/owner/inquiries/${inquiryId}`, {...config, params: params});
    },

    answer(inquiryId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/inquiries/${inquiryId}/answer`, params, config);
    },
}
export default ownerInquiriesApi;
