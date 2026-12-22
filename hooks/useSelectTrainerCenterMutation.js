import {useMutation, useQueryClient} from "@tanstack/react-query";
import useAuth from "@/hooks/useAuth";
import {reloadTrainerCenterQueries} from "@/hooks/useTrainerHomeQuery";
import {selectTrainerCenterMutationKey, useTrainerUserSync} from "@/components/trainer/TrainerUserSync";
import trainerCentersApi from "@/lib/api/trainer/trainerCentersApi";

// 트레이너 지금 센터 바꾸기 (PATCH /api/trainer/centers/{center}/select, 02). 프로필 편집 소속센터 시트, 홈 근무 센터 목록, 다른 센터 화면으로 가는 알림(useOpenInTrainerCenter)이 같이 쓴다
// 응답(바뀐 트레이너 내 정보)으로 저장된 내 정보를 바꾸고, 지금 센터에 딸린 트레이너앱 값(['trainer'])을 모두 다시 받는다
// 홈 요약은 다시 받는 동안 이전 센터의 다음 수업 카드가 누를 수 있는 버튼으로 남지 않게 처음 상태로 되돌려 받는다 (reloadTrainerCenterQueries)
// 내 정보를 맞추는 중이면(TrainerUserSync) 끝난 뒤 보내고, 응답으로 바꾼 내 정보를 맞춘 것으로 본다. 고르기 전 센터로 받은 내 정보가 고른 센터를 덮지 않게 한다
// onSelected: 바꾼 뒤 (시트, 목록 닫기)
export default function useSelectTrainerCenterMutation({onSelected}) {
    const queryClient = useQueryClient();
    const {updateUser} = useAuth('trainer');
    const {waitForSync, markSynced} = useTrainerUserSync();

    return useMutation({
        mutationKey: selectTrainerCenterMutationKey,
        mutationFn: (centerId) => waitForSync().then(() => trainerCentersApi.select(centerId)).then(response => response.data.data),
        onSuccess: (trainer) => {
            updateUser(trainer);
            markSynced();
            onSelected();
            return reloadTrainerCenterQueries(queryClient);
        },
    });
}
