import axiosInstance from "@/lib/util/axiosInstance";

// 지점별 광고 수신
const marketingCentersApi = {
    index: (prefix) => axiosInstance.get(`${prefix}/marketing-centers`, {skipErrorPage: true, skipAlert: true}),
    update: (prefix, centerId, isEnabled, config = {}) => axiosInstance.patch(`${prefix}/marketing-centers/${centerId}`, {is_enabled: isEnabled}, config),
};

export default marketingCentersApi;
