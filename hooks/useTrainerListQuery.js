import {useInfiniteQuery} from "@tanstack/react-query";
import trainersApi from "@/lib/api/trainersApi";
import {getNextPageParam} from "@/lib/util/utils";

// 회원앱 트레이너 목록 (GET /api/trainers, 무한 스크롤, 06). 트레이너 전체 탐색, 등록한 트레이너의 카드 목록과 이름 검색 시트 결과가 같이 쓴다
// 검색 시트 결과는 목록 조건에 입력한 이름만 바꾼 것이라 검색한 뒤 목록과 같은 키가 된다. 같은 키를 쓰는 곳의 설정이 어긋나지 않게 여기 한 곳에 둔다
// 카드의 예약 가능 시각이 다른 회원의 예약으로 바뀌어 오래된 값이 보이면 안 되므로 staleTime 을 0 으로 둔다 (06 화면별 API)
// form: 목록 조건 (word, specialties, career_range, start_hour, end_hour, order_by, 등록한 트레이너면 is_mine)
// enabled: 부를지 (검색 시트는 열려 있고 입력한 이름이 있을 때만)
// placeholderData: 새 조건을 받는 동안 보여 줄 값. 넘기지 않으면 루트 QueryProvider 기본값(keepPreviousData, 이전 조건의 목록)을 쓴다
export default function useTrainerListQuery(form, {enabled = true, placeholderData} = {}) {
    return useInfiniteQuery({
        queryKey: ['trainers', form],
        queryFn: ({pageParam}) => trainersApi.index({...form, page: pageParam}).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
        staleTime: 0,
        enabled,
        // undefined 를 넘기면 기본값을 덮어써서 받은 때만 넣는다
        ...(placeholderData && {placeholderData}),
    });
}
