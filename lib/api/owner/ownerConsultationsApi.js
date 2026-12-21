import axiosInstance from "@/lib/util/axiosInstance";

const ownerConsultationsApi = {
    counts(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/consultations/counts", {...config, params: params});
    },

    calendar(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/consultations/calendar", {...config, params: params});
    },

    index(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/consultations", {...config, params: params});
    },

    accept(consultationId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/consultations/${consultationId}/accept`, params, config);
    },

    reject(consultationId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/consultations/${consultationId}/reject`, params, config);
    },
}
export default ownerConsultationsApi;
