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
                    <Suspense fallback={null}>
                        {children}
                    </Suspense>
                    <ApiDebugToast/>
                </Provider>
            </QueryProvider>
        </NuqsAdapter>
        <FeedbackWidget/>
        </body>
        </html>
    );
}