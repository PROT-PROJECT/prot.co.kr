import {useQuery} from "@tanstack/react-query";
import centersApi from "@/lib/api/centersApi";

// 센터 자세히보기 (GET /api/centers/{center}). 길찾기 카드, 지도 표시, 자세히보기 시트가 같은 쿼리를 써서 한 번만 부른다
// id 는 주소에서 온 글자와 응답의 숫자가 섞여서 숫자로 맞춘 키를 쓴다 (['centers', 1])
// 센터 정보는 대표가 설정에서 바꿀 때만 달라지고 오래된 값이 보여도 문제가 적어 기본 staleTime(30초)을 그대로 쓴다
export default function useCenterQuery(centerId, {enabled = true, config} = {}) {
    return useQuery({
        queryKey: ['centers', Number(centerId)],
        queryFn: () => centersApi.show(centerId, {}, config).then(response => response.data.data),
        enabled,
    });
}
