'use client';

import { QueryClientProvider, QueryClient, keepPreviousData } from "@tanstack/react-query";
import { useState } from "react";

// 섹션별 QueryClient 제공자.
// 사용자 페이지는 기본 staleTime(30초), 어드민 등 운영 레이아웃은 staleTime={0}으로 감싸 항상 최신 데이터를 받도록 오버라이드한다.
export default function QueryProvider({ children, staleTime = 1000 * 30 }) {
    const [queryClient] = useState(() => new QueryClient({
        defaultOptions: {
            queries: {
                retry: 0,
                staleTime,
                // gcTime 은 지정하지 않는다. 기본값이 브라우저 5분, 서버 Infinity 다
                // 지정하면 서버에서도 쿼리마다 그 시간짜리 타이머가 걸려, 요청이 끝난 QueryClient 와 그 안의 쿼리가 그동안 서버 메모리에 남는다
                refetchOnWindowFocus: false,
                // queryKey 변경(페이지 전환 등) 시 새 데이터 도착 전까지 이전 데이터 유지
                placeholderData: keepPreviousData,
            },
        },
    }));

    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
