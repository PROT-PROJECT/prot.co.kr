import axiosInstance from "@/lib/util/axiosInstance";

const ptBookingsApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/pt-bookings", {...config, params: params});
    },

    store(params = {}, config = {}) {
        return axiosInstance.post("/api/pt-bookings", params, config);
    },

    storeOrder(params = {}, config = {}) {
        return axiosInstance.post("/api/pt-bookings/orders", params, config);
    },

    confirmOrder(params = {}, config = {}) {
        return axiosInstance.post("/api/pt-bookings/orders/confirm", params, config);
    },

    show(id, config = {}) {
        return axiosInstance.get("/api/pt-bookings/" + id, config);
    },

    cancel(id, params = {}, config = {}) {
        return axiosInstance.patch("/api/pt-bookings/" + id + "/cancel", params, config);
    },

    slots(id, config = {}) {
        return axiosInstance.get("/api/pt-bookings/" + id + "/slots", config);
    },

    reschedule(id, params = {}, config = {}) {
        return axiosInstance.patch("/api/pt-bookings/" + id + "/reschedule", params, config);
    },
}
export default ptBookingsApi;
