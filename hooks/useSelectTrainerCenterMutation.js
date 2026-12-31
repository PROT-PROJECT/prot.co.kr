import {useMutation, useQueryClient} from "@tanstack/react-query";
import {useRouter} from "next/navigation";
import useAuth from "@/hooks/useAuth";
import {reloadTrainerCenterQueries} from "@/hooks/useTrainerHomeQuery";
import {selectTrainerCenterMutationKey, useTrainerUserSync} from "@/components/trainer/TrainerUserSync";
import trainerCentersApi from "@/lib/api/trainer/trainerCentersApi";
import {showConfirm} from "@/lib/util/dialog";

// 열어 둔 목록에서 고른 센터의 근무 권한이 그사이 끝난 때의 서버 문구
const REMOVED_MESSAGE = '근무 중인 헬스장만 선택할 수 있습니다.';

// 트레이너 지금 센터 바꾸기 (PATCH /api/trainer/centers/{center}/select, 02). 프로필 편집 소속센터 시트, 홈 근무 센터 목록, 다른 센터 화면으로 가는 알림(useOpenInTrainerCenter)이 같이 쓴다
// 응답(바뀐 트레이너 내 정보)으로 저장된 내 정보를 바꾸고, 지금 센터에 딸린 트레이너앱 값(['trainer'])을 모두 다시 받는다
// 홈 요약은 다시 받는 동안 이전 센터의 다음 수업 카드가 누를 수 있는 버튼으로 남지 않게 처음 상태로 되돌려 받는다 (reloadTrainerCenterQueries)
// 내 정보를 맞추는 중이면(TrainerUserSync) 끝난 뒤 보내고, 응답으로 바꾼 내 정보를 맞춘 것으로 본다. 고르기 전 센터로 받은 내 정보가 고른 센터를 덮지 않게 한다
// onSelected: 바꾼 뒤 (시트, 목록 닫기, 대상 화면 이동). onRemoved: 근무 권한이 끝나 못 바꾼 때 (시트, 목록만 닫기)
export default function useSelectTrainerCenterMutation({onSelected, onRemoved}) {
    const queryClient = useQueryClient();
    const router = useRouter();
    const {updateUser} = useAuth('trainer');
    const {waitForSync, markSynced} = useTrainerUserSync();

    return useMutation({
        mutationKey: selectTrainerCenterMutationKey,
        mutationFn: (centerId) => waitForSync().then(() => trainerCentersApi.select(centerId, {skipAlertMessages: [REMOVED_MESSAGE]})).then(response => response.data.data),
        onSuccess: (trainer) => {
            updateUser(trainer);
            markSynced();
            onSelected();
            return reloadTrainerCenterQueries(queryClient);
        },
        // Figma '센터 전환 / 접근 해제' (1836:36599)
        onError: async (error) => {
            if (error.response?.data?.message !== REMOVED_MESSAGE) return;
            onRemoved?.();
            queryClient.invalidateQueries({queryKey: ['trainer', 'center-trainers']});
            const isConfirmed = await showConfirm({title: '센터에 접근할 수 없어요', description: '근무 권한이 변경되었어요.\n센터 관리자에게 등록 상태를 확인해 주세요.', confirmLabel: '다른 센터 선택'});
            if (isConfirmed) router.push('/trainer/mypage/gyms');
        },
    });
}
