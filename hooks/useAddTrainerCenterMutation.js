import {useMutation} from "@tanstack/react-query";
import useReloadTrainerCenterData from "@/hooks/useReloadTrainerCenterData";
import trainerCentersApi from "@/lib/api/trainer/trainerCentersApi";

/*
 * 트레이너 근무 센터 추가 (POST /api/trainer/center-trainers, 02 화면별 API 88). 헬스장 추가 · 코드 입력의 코드 확인이 쓴다
 * 지금 센터가 비어 있었으면 더한 센터가 지금 센터가 된다. 더하면 트레이너 내 정보와 트레이너앱 값을 다시 받는다
 * 실패는 쓰는 화면이 창으로 알린다 (Figma 09 의 불일치, 중복 등록, 응답 지연). 그래서 공통 알림과 오류 화면을 끈다
 */
export default function useAddTrainerCenterMutation() {
    const reloadTrainerCenterData = useReloadTrainerCenterData();

    return useMutation({
        mutationFn: (params) => trainerCentersApi.storeCenterTrainer(params, {skipAlert: true, skipErrorPage: true}),
        onSuccess: reloadTrainerCenterData,
    });
}
