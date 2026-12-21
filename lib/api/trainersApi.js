import axiosInstance from "@/lib/util/axiosInstance";

const trainersApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/trainers", {...config, params: params});
    },

    show(id, params = {}, config = {}) {
        return axiosInstance.get("/api/trainers/" + id, {...config, params: params});
    },

    reviews(id, params = {}, config = {}) {
        return axiosInstance.get("/api/trainers/" + id + "/reviews", {...config, params: params});
    },

    availabilities(id, params = {}, config = {}) {
        return axiosInstance.get("/api/trainers/" + id + "/availabilities", {...config, params: params});
    },

    slots(id, params = {}, config = {}) {
        return axiosInstance.get("/api/trainers/" + id + "/availabilities/slots", {...config, params: params});
    },

    bookingOptions(id, params = {}, config = {}) {
        return axiosInstance.get("/api/trainers/" + id + "/booking-options", {...config, params: params});
    },
}
export default trainersApi;
