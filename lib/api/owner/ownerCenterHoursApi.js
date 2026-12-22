import axiosInstance from "@/lib/util/axiosInstance";

// 대표 지금 센터의 요일별 시간 8줄 (02, 05). 운영 시간(설정 헬스장 정보)과 상담 시간(상담 시간 설정 모달)을 type(CenterHourType)으로 나눈다
const ownerCenterHoursApi = {
    // 요일별 시간 (type). 월 ~ 일, 공휴일 순서로 온다
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/center-hours", {...config, params: params});
    },

    // 8줄 한번에 저장 (type, hours[{day, start_time, end_time, is_closed}]). 휴무가 아닌 줄의 시작이 끝보다 늦으면 서버 문구로 거절한다
    update(params = {}, config = {}) {
        return axiosInstance.patch("/api/owner/center-hours", params, config);
    },
}
export default ownerCenterHoursApi;
