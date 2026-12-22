import {useQuery} from "@tanstack/react-query";
import inquiriesApi from "@/lib/api/inquiriesApi";

/*
 * 회원과 이어진 명부 행이 있는 센터 목록 (GET /api/inquiries/centers, 지금 센터부터, 14)
 * 문의 화면의 헬스장 카드와 헬스장변경 시트, 마이의 헬스장변경 시트가 같이 쓴다. 두 화면이 같은 캐시 자리(['inquiries', 'centers'])를 쓰므로 요청 조건을 더할 때는 여기서 더한다
 * location: 기기 위치 {latitude, longitude} 또는 null. 있으면 목록 API 에 넣어 카드에 거리가 나온다 (순서는 바뀌지 않는다)
 *   위치는 화면을 연 뒤에 받아서, 위치가 오면 다시 받는 동안 앞의 목록을 그대로 보인다 (QueryProvider 기본 placeholderData 가 keepPreviousData 다)
 * options: useQuery 에 더할 옵션 (마이는 시트를 열 때만 받게 enabled 를 넘긴다)
 */
export default function useInquiryCentersQuery(location = null, options = {}) {
    return useQuery({
        queryKey: ['inquiries', 'centers', location],
        queryFn: () => inquiriesApi.centers(location === null ? {} : location).then(response => response.data.data),
        ...options,
    });
}
