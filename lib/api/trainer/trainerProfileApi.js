import axiosInstance from "@/lib/util/axiosInstance";

// 트레이너 본인 프로필 (06). 이름, 사진, 경력, 전문분야, 소개, 자격증, 근무 센터(is_current), 만족한 회원 수, 예약 변경·취소 설정 (07)
const trainerProfileApi = {
    // 내 프로필 (마이 카드, 내 프로필, 프로필 편집)
    show(config = {}) {
        return axiosInstance.get("/api/trainer/profile", config);
    },

    // 프로필 저장 (career_years, specialties, introduction, one_line_introduction, certificates, img, photo_imgs)
    // 사진은 남길 사진을 {id} 로, 새 사진을 파일로 보낸다. 보내지 않은 칸은 그대로 두고 빈 값(null)이면 비운다
    update(params = {}, config = {}) {
        return axiosInstance.patch("/api/trainer/profile", params, config);
    },

    // 예약 변경·취소 설정 저장 (allows_booking_reschedule, allows_booking_cancel: 0, 1). 지금 값은 내 프로필의 trainer_profile 에 있다
    updateBookingPolicy(params = {}, config = {}) {
        return axiosInstance.patch("/api/trainer/booking-policy", params, config);
    },
}
export default trainerProfileApi;
