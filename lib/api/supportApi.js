import axiosInstance from "@/lib/util/axiosInstance";

// 본사가 저장한 고객센터 채널 (Spring 에만 있다). 받지 못하면 화면은 원래 메뉴를 그대로 보여 준다
const supportApi = {
    channels(isTrainer) {
        return axiosInstance.get(`/api${isTrainer ? '/trainer' : ''}/support-channels`, {skipErrorPage: true, skipAlert: true});
    },
};

export default supportApi;
