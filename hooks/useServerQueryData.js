import {useState} from "react";
import {useQueryClient} from "@tanstack/react-query";

/*
 * 서버 컴포넌트가 미리 받은 값(SSR)을 쿼리 캐시에 넣는다. 같은 컴포넌트의 useQuery 보다 먼저 불러야 서버 렌더와 하이드레이션 렌더에 그 값이 그려진다 (회원 홈)
 * serverQuery: {data: 쿼리 값, fetchedAt: 서버가 받은 시각(밀리초)}. 서버에서 받지 않았거나 받지 못했으면 null 이라 넣지 않고 useQuery 가 브라우저에서 받는다
 * 캐시에 그 쿼리가 없을 때만 넣는다. 이미 있으면(앞서 받은 값, 루틴 시작 뒤 비운(resetQueries) 쿼리) 그대로 둔다
 *   Next 는 받아 둔 화면의 서버 결과를 다시 쓴다 (화면 이동은 30초, 뒤로가기는 시간 제한 없이). 그래서 serverQuery 가 캐시보다 오래된 값일 수 있다
 * 받은 때(dataUpdatedAt)는 서버가 받은 시각으로 둔다. 다시 쓴 오래된 결과는 staleTime 이 지난 값이라 바로 다시 받고,
 *   운동 시간(useElapsedSeconds)은 서버가 잰 시각부터 센다
 */
export default function useServerQueryData(queryKey, serverQuery) {
    const queryClient = useQueryClient();

    // 처음 그릴 때 그리는 중에 한 번만 넣는다 (useState 의 초기값 함수는 처음 그릴 때만 돈다). useEffect 에서 넣으면 서버 렌더와 하이드레이션 렌더에 값이 없다
    useState(() => {
        if (serverQuery === null || queryClient.getQueryState(queryKey) !== undefined) return;
        queryClient.setQueryData(queryKey, serverQuery.data, {updatedAt: serverQuery.fetchedAt});
    });
}
