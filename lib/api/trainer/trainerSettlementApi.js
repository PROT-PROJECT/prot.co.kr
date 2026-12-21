import axiosInstance from "@/lib/util/axiosInstance";

const trainerSettlementApi = {
    show(config = {}) {
        return axiosInstance.get("/api/trainer/settlement", config);
    },
}
export default trainerSettlementApi;
