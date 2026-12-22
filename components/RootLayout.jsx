'use client'

import {Provider, useDispatch} from "react-redux";
import store, {actions} from '../app/store';
import Message from "@/components/Message";
import {Suspense, useEffect} from "react";
import QueryProvider from "@/components/QueryProvider";
import ApiDebugToast from "@/components/ApiDebugToast";
import FeedbackWidget from "@/components/FeedbackWidget";
import {NuqsAdapter} from "nuqs/adapters/next/app";
import {themeModeScript} from "@/lib/util/themeMode";

// PersistGate 사용 금지: 서버 렌더에서 loading이 그려져 SSR HTML이 통째로 비게 됨. app/store.js 의 persistStore(store) 가 localStorage 와 자동으로 동기화한다
// head 의 스크립트는 화면 모드(lib/util/themeMode.js)를 첫 화면을 그리기 전에 html 의 data-theme 에 넣는다. 서버 HTML 에 없는 값이라 html 의 속성 불일치 경고를 끈다
export default function RootLayout({children}) {

    return (
        <html lang="ko" suppressHydrationWarning>
        <head>
            <script dangerouslySetInnerHTML={{__html: themeModeScript}}/>
        </head>
        <body>
        <NuqsAdapter>
            <QueryProvider>
                <Provider store={store}>
                    <Message/>
                    {/* 페이지 레벨 useSearchParams의 CSR bailout을 이 경계 안으로 국한 — 루트까지 강등 전파 방지 */}
                    <Suspense fallback={null}>
                        {children}
                    </Suspense>
                    {/* 로컬 전용 API 호출 토스트 (다른 환경에서는 로그가 쌓이지 않아 렌더되지 않는다) */}
                    <ApiDebugToast/>
                </Provider>
            </QueryProvider>
        </NuqsAdapter>
        {/* 고객 피드백 핀 위젯. 개발 서버(app.dev.prot.co.kr)에서만 불러온다 */}
        <FeedbackWidget/>
        </body>
        </html>
    );
}