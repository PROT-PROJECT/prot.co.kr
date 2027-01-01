import axiosInstance from "@/lib/util/axiosInstance";

// 지점 자료 CSV (type: members, tickets, attendance, payments, lessons). 이용이 끝난 지점도 종료일부터 30일까지 받는다
// 끝난 지점은 비밀번호를 다시 확인한다. 머리글에는 영문만 실을 수 있어 base64 로 보낸다
const ownerCenterExportApi = {
    download(params = {}, password = '', config = {}) {
        const headers = password === '' ? {} : {'X-Reauth-Password': btoa(String.fromCharCode(...new TextEncoder().encode(password)))};
        return axiosInstance.get("/api/owner/center-export", {...config, params: params, headers});
    },
}
export default ownerCenterExportApi;
