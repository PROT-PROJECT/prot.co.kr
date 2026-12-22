import {useMutation} from "@tanstack/react-query";
import useExitFlow from "@/hooks/useExitFlow";
import useReloadTrainerCenterData from "@/hooks/useReloadTrainerCenterData";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";
import trainerCentersApi from "@/lib/api/trainer/trainerCentersApi";
import {AUTH_GUARDS} from "@/lib/util/constants";

/*
 * 트레이너 근무 센터 추가 (POST /api/trainer/center-trainers, 02 화면별 API 88). 헬스장 추가 · 코드 입력의 센터에 등록(code, 헬스장 추가 · 검색에서 고른 센터 center_id)이 쓴다
 * 지금 센터가 비어 있었으면 더한 센터가 지금 센터가 된다. 더하면 트레이너 내 정보와 트레이너앱 값을 다시 받고, 헬스장을 더하는 흐름의 끝이라 갈 화면으로 간다
 *   흐름(검색, 코드 입력)의 기록은 되감아 지운다. 흐름 바로 앞 화면이 갈 화면이면 그 기록으로 돌아가고, 아니면 흐름 자리를 갈 화면으로 바꾼다 (useExitFlow)
 * 없는 코드, 고른 센터의 코드가 아닌 코드, 이미 근무 중인 센터, 퇴사 처리된 센터는 서버 문구를 axiosInstance 가 알림으로 띄운다
 * 근무 센터를 더한 뒤 갈 화면은 Figma 에 없어 헬스장 관리(nextHref)로 간다 (사용자 지시 12-01, 확정된 것 트레이너-8, 트레이너연동-27)
 *   근무 센터가 하나도 없을 때 더한 첫 센터(트레이너 가입 직후, 홈의 헬스장 추가)는 트레이너 홈으로 간다. 회원앱 가입이 센터를 고른 뒤 홈으로 가는 것과 같다 (사용자 지시 12-07)
 * nextHref: 근무 센터가 있을 때 더한 뒤 갈 화면, flowPath: 헬스장 추가 흐름 화면들의 공통 주소 (useExitFlow)
 */
export default function useAddTrainerCenterMutation(nextHref, flowPath) {
    const exitFlow = useExitFlow(flowPath);
    const reloadTrainerCenterData = useReloadTrainerCenterData();
    const {hasCenter} = useTrainerCenterStatus();

    return useMutation({
        mutationFn: (params) => trainerCentersApi.storeCenterTrainer(params),
        // 갈 화면은 보내기 전에 정한다. 더한 뒤 내 정보를 다시 받으면 첫 센터도 지금 센터가 되어 있다
        onMutate: () => ({destination: hasCenter ? nextHref : AUTH_GUARDS.trainer.homePath}),
        onSuccess: async (response, params, onMutateResult) => {
            await reloadTrainerCenterData();
            exitFlow(onMutateResult.destination);
        },
    });
}
