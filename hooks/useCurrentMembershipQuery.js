import {useQuery} from "@tanstack/react-query";
import membershipsApi from "@/lib/api/membershipsApi";

// 지금 센터의 지금 회원권 (GET /api/memberships/current). 회원권이 없으면 data 가 null 이다
// 마이 이용권 D-day 와 회원권 정보가 같은 쿼리를 써서 한 번만 부른다
// config: axios 설정. 같은 화면의 다른 쿼리도 지금 센터가 없으면 같은 문구로 거절해서, 알림이 두 번 뜨지 않게 {skipAlert: true} 를 준다
// 회원권은 대표가 결제를 기록할 때만 바뀌어 기본 staleTime(30초)을 그대로 쓴다
export default function useCurrentMembershipQuery(config = {}) {
    return useQuery({
        queryKey: ['memberships', 'current'],
        queryFn: () => membershipsApi.current({}, config).then(response => response.data.data),
    });
}
