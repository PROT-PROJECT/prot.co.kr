'use client';

import {useEffect, useState} from "react";
import {persistor} from "@/app/store";
import {SessionExpiredModal} from "@/components/app/ExceptionModals";
import {APP_SESSION_EXPIRED_EVENT} from "@/lib/util/constants";

// 회원앱, 트레이너앱 화면에서 API 가 401(로그인 만료)이면 axiosInstance 가 보내는 이벤트를 받아 세션 만료 모달(12:20947)을 띄운다
// axiosInstance 가 이미 저장된 로그인 정보를 지웠다. [로그인] 은 지운 정보를 redux-persist 가 localStorage 에 다 쓴 뒤 돌아올 주소를 붙인 로그인 화면으로 간다
// 여러 요청이 한꺼번에 401 이어도 처음 받은 로그인 주소로 한 번만 띄운다
// 다른 화면으로 옮겨도 닫지 않는다. 뒤로가기는 라우터 캐시를 다시 써서 proxy 가 돌지 않고, 로그인 정보가 지워진 화면은 CenterGuard 가 그리지 않아 빈 화면에 남는다
//   그래서 [로그인] 으로 로그인 화면에 가야만 닫힌다 (문서를 새로 받으며 이 화면도 사라진다)
export default function SessionExpiredOverlay() {
    const [loginUrl, setLoginUrl] = useState(null);

    useEffect(() => {
        const open = (event) => setLoginUrl(currentLoginUrl => currentLoginUrl ?? event.detail.loginUrl);
        window.addEventListener(APP_SESSION_EXPIRED_EVENT, open);
        return () => window.removeEventListener(APP_SESSION_EXPIRED_EVENT, open);
    }, []);

    // 세션이 끝난 화면을 기록에서 로그인 화면으로 바꾼다. 다시 로그인하면 로그인 화면도 바꿔(login replace) 보던 화면으로 돌아가서, 같은 화면이 기록에 두 번 남지 않는다
    const goToLogin = () => {
        persistor.flush().then(() => {
            location.replace(loginUrl);
        });
    };

    return <SessionExpiredModal isOpen={loginUrl !== null} onLogin={goToLogin}/>;
}
