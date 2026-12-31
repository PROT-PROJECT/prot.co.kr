import {usePathname} from "next/navigation";
import {useMutation} from "@tanstack/react-query";
import useAuth from "@/hooks/useAuth";
import usersApi from "@/lib/api/usersApi";
import trainerAuthApi from "@/lib/api/trainer/trainerAuthApi";
import {getGuardByPathname} from "@/lib/util/utils";

// 위치기반서비스 이용약관에 동의를 저장하는 API. 회원앱과 트레이너앱은 계정이 달라 따로 있다
const GUARD_ACCOUNT_API = {
    api: usersApi,
    trainer: trainerAuthApi,
};

/*
 * 로그인한 계정(회원앱은 회원, 트레이너앱은 트레이너)의 위치기반서비스 이용약관 동의
 * isLocationAgreed: 동의했는지. 동의하기 전에는 위치 권한이 있어도 기기 위치를 쓰지 않는다 (useDeviceLocationRequest, useGrantedDeviceLocation)
 * withdrawMutation: 동의 철회. 저장된 내 정보의 location_agreed_at 이 비어 비콘 감지와 기기 위치 사용이 멈춘다
 * agreeMutation: 동의를 저장하는 요청. 응답의 내 정보(location_agreed_at)로 저장된 내 정보를 바꾼다. 실패 안내는 axiosInstance 가 띄운다
 */
export default function useLocationAgreement() {
    const guard = getGuardByPathname(usePathname());
    const {user, updateUser} = useAuth(guard);

    const agreeMutation = useMutation({
        mutationFn: () => GUARD_ACCOUNT_API[guard].agreeLocation(),
        onSuccess: (response) => updateUser(response.data.data),
    });

    const withdrawMutation = useMutation({
        mutationFn: () => GUARD_ACCOUNT_API[guard].withdrawLocation(),
        onSuccess: (response) => updateUser(response.data.data),
    });

    // 저장된 내 정보가 없을 수 있다 (로그아웃한 직후, 서버 렌더)
    return {isLocationAgreed: Boolean(user?.location_agreed_at), agreeMutation, withdrawMutation};
}
