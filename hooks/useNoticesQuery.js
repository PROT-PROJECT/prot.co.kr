import {useQuery} from "@tanstack/react-query";
import useServerQueryData from "@/hooks/useServerQueryData";
import {noticeSources} from "@/lib/api/noticeSources";

// 소식 목록 한 페이지 (회원 GET /api/notices, 트레이너 GET /api/trainer/notices, 13). 회원 홈 공지 2행과 소식 전체 탭의 배너, 공지 3개, 이벤트 2개, 공지사항 탭 배너, 이벤트 탭 배너가 같은 쿼리를 쓴다
// 무한 스크롤 목록(소식 공지사항, 이벤트 탭)은 useInfiniteQuery 라 이 훅을 쓰지 않는다
// params: 목록 조건 (type, is_banner, per_page). queryKey 가 [...source.queryKey, params] 다
// config: axios 설정. 같은 화면의 다른 쿼리가 실패 알림을 띄우면 {skipAlert: true} 를 준다
// source: 받는 곳 (noticeSources.user, noticeSources.trainer), enabled: 부를 수 있는지 (트레이너앱은 지금 센터를 확인한 뒤에 부른다)
// serverQuery: 서버 컴포넌트가 미리 받은 응답 본문과 받은 시각 (회원 홈 공지 2행 SSR, useServerQueryData). 서버에서 받지 않았으면 null
// 대표가 글을 올려도 이 기기에서 무효화할 쿼리가 없어 기본 staleTime(30초)을 따른다
export default function useNoticesQuery(params, config = {}, source = noticeSources.user, enabled = true, serverQuery = null) {
    const queryKey = [...source.queryKey, params];
    useServerQueryData(queryKey, serverQuery);

    return useQuery({
        queryKey,
        queryFn: () => source.api.index(params, config).then(response => response.data),
        enabled,
    });
}
