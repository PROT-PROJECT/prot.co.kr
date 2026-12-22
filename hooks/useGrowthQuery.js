import {useQuery} from "@tanstack/react-query";
import growthApi from "@/lib/api/growthApi";

/*
 * 회원 성장 (GET /api/growth): 누적 XP, 누적 출석일, 이번 주 출석, 이어서 달성한 주, 오늘 얻은 XP, 칭호
 * 홈 출석과 칭호 요약, 체크인과 마이의 나의 성장 바로가기, 나의 성장, 칭호 보관함, 마이 대표 칭호가 같은 캐시를 쓴다
 * 체크인으로만 바뀌고 체크인(useCheckIn)과 대표 칭호 변경(TitleVault)이 이 키를 무효화한다. 날이 바뀌면 오늘 얻은 XP 가 사라져서 화면에 들어올 때마다 다시 받는다 (staleTime 0)
 */
export const growthQueryKey = ['growth'];

export default function useGrowthQuery() {
    return useQuery({
        queryKey: growthQueryKey,
        queryFn: () => growthApi.show().then(response => response.data.data),
        staleTime: 0,
    });
}
