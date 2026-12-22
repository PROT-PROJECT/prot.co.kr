import {useQueryClient} from "@tanstack/react-query";
import useAuth from "@/hooks/useAuth";
import {reloadTrainerCenterQueries} from "@/hooks/useTrainerHomeQuery";

// 근무 센터를 더하거나 지운 뒤 부르는 함수를 돌려준다. 트레이너 내 정보(지금 센터가 바뀌었을 수 있다)를 다시 받고, 센터마다 다른 트레이너앱 값(['trainer'])을 모두 다시 받는다
// 헬스장 관리의 삭제하기, 헬스장 추가 코드 입력의 근무 센터 추가(useAddTrainerCenterMutation)가 같이 쓴다
// 지금 센터가 바뀌었을 수 있어 홈 요약은 처음 상태로 되돌려 받는다 (reloadTrainerCenterQueries, 센터 선택 useSelectTrainerCenterMutation 과 같다)
export default function useReloadTrainerCenterData() {
    const queryClient = useQueryClient();
    const {refreshUser} = useAuth('trainer');

    return async () => {
        await refreshUser();
        await reloadTrainerCenterQueries(queryClient);
    };
}
