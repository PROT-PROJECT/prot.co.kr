import {useQuery} from "@tanstack/react-query";
import ownerCentersApi from "@/lib/api/owner/ownerCentersApi";

// 대표 지금 센터 정보의 쿼리 키 (GET /api/owner/center). 회원, 트레이너를 더하거나 지우고 센터 정보를 저장한 뒤 무효화한다
export const ownerCenterQueryKey = ['owner', 'center'];

/*
 * 대표 지금 센터 정보 (02). 왼쪽 메뉴의 회원 관리 수(users_count), 트레이너 관리 수(trainers_count), 헬스장 가입 코드(code), 현재 헬스장 이름과
 * 설정 헬스장 정보가 같이 쓴다. 회원 수는 지워지지 않은 명부 행, 트레이너 수는 상태와 상관없는 소속 행이다 (회원 관리, 트레이너 관리 전체 탭과 같은 기준)
 */
export default function useOwnerCenterQuery() {
    return useQuery({
        queryKey: ownerCenterQueryKey,
        queryFn: () => ownerCentersApi.show().then(response => response.data.data),
    });
}
