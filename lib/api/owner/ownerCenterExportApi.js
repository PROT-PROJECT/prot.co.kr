import axiosInstance from "@/lib/util/axiosInstance";

// 지점 자료 CSV (type: members, tickets, attendance, payments, lessons). 이용이 끝난 지점도 종료일부터 30일까지 받는다
const ownerCenterExportApi = {
    download(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/center-export", {...config, params: params});
    },
}
export default ownerCenterExportApi;
