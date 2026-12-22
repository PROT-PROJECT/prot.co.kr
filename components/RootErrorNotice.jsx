'use client'
import "@/public/css/prot-tokens.css";
import {useEffect, useState, useSyncExternalStore} from "react";
import {usePathname} from "next/navigation";
import Img from "@/components/Img";
import {hideSplashScreen} from "@/lib/util/splashScreen";
import {getHomePathByPathname, hasBackHistory} from "@/lib/util/utils";
import styles from "@/components/RootErrorNotice.module.css";

// 오류 화면(app/error.jsx)과 없는 주소 화면(app/not-found.jsx)이 같이 쓰는 안내. 로고, 제목, 설명, [홈으로] / [이전 화면으로] 버튼
// Figma 에 없는 화면이라 회원앱 오류 안내(components/app/ErrorNotice)의 글자, 버튼 모양에 로고를 더했다
// 두 화면은 루트 레이아웃 바로 아래라 화면 묶음 레이아웃(AppFrame 등)이 그려지지 않는다. tailwind.css 를 여기서 불러오면 관리자(bootstrap) 화면에도 preflight 가 들어가므로
//   모양은 RootErrorNotice.module.css 로 그리고, 색과 글자 크기는 prot-tokens.css 값을 쓴다
// [홈으로] 와 돌아갈 기록이 없을 때의 [이전 화면으로] 는 지금 주소가 속한 화면 묶음의 홈으로 간다 (getHomePathByPathname)
// 다른 화면으로 갈 때는 Next 라우터 대신 문서를 새로 받는다 (location)
//   Next 오류 경계는 주소의 경로(pathname)가 바뀔 때만 풀려서, 홈에서 난 오류에서 홈으로 가거나 쿼리만 다른 기록으로 돌아가면 오류 화면이 그대로 남는다
//   그래서 기기 뒤로가기와 [이전 화면으로] 로 기록을 옮겨도(popstate) 그 주소의 문서를 새로 받는다
// 남은 초 안내와 자동 이동은 돌아갈 기록이 있을 때만 한다 (isAutoGoBack). 기록이 없으면 안내 없이 버튼만 둔다
//   기록이 없을 때 홈으로 자동 이동하면, 레이아웃 오류처럼 홈도 오류인 경우 두 화면을 60초마다 오가며 오류를 계속 기록한다
//   기록이 있을 때만 이동하면 기록을 한 칸씩 거슬러 가다 첫 기록에서 멈춘다
// 기록은 브라우저에서만 알 수 있다. 서버에서 그릴 때(없는 주소 화면)는 있다고 보고, 브라우저에서 처음 그릴 때는 실제 값으로 그려 안내가 생겼다 사라져 보이지 않게 한다 (useSyncExternalStore)
// 앱을 켠 첫 화면이 이 화면이면 회원앱, 트레이너앱 레이아웃(AppSplashScreen)이 그려지지 않아서, 앱을 켤 때 뜬 네이티브 스플래시를 여기서 닫는다 (lib/util/splashScreen)
//   닫지 않으면 네이티브 스플래시의 최대 시간(5초)이 지나야 이 화면이 보인다. 대표 웹, 관리자, 브라우저에서는 네이티브 스플래시가 없어 아무 일도 없다

const subscribePopState = (onChange) => {
    window.addEventListener('popstate', onChange);
    return () => window.removeEventListener('popstate', onChange);
};

// title: 제목, description: 설명, autoGoBackSeconds: 돌아갈 기록이 있으면 이 초가 지난 뒤 이전 화면으로 돌아간다 (남은 초를 보여 준다)
export default function RootErrorNotice({title, description, autoGoBackSeconds}) {
    const homePath = getHomePathByPathname(usePathname());
    const [countdown, setCountdown] = useState(autoGoBackSeconds);
    const canGoBack = useSyncExternalStore(subscribePopState, hasBackHistory, () => true);
    const isAutoGoBack = autoGoBackSeconds !== undefined && canGoBack;

    const goHome = () => {
        window.location.assign(homePath);
    };

    const goBack = () => {
        if (canGoBack) {
            window.history.back();
            return;
        }
        goHome();
    };

    useEffect(() => {
        hideSplashScreen();
    }, []);

    useEffect(() => {
        const reload = () => window.location.reload();
        window.addEventListener('popstate', reload);
        return () => window.removeEventListener('popstate', reload);
    }, []);

    useEffect(() => {
        if (!isAutoGoBack) return;

        if (countdown <= 0) {
            goBack();
            return;
        }

        const timer = setTimeout(() => {
            setCountdown(prev => prev - 1);
        }, 1000);

        return () => clearTimeout(timer);
    }, [countdown, isAutoGoBack]);

    return (
        <main className={styles.page}>
            <div className={styles.box}>
                <Img src="/images/user-entry/logo.svg" width={60} height={61.538} alt="PROT" priority/>
                <h1 className={styles.title}>{title}</h1>
                <p className={styles.description}>{description}</p>
                {isAutoGoBack && (
                    <p className={styles.countdown}>
                        <svg className={styles.countdownIcon} width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                            <path d="M14 8C14 11.3137 11.3137 14 8 14C4.68629 14 2 11.3137 2 8C2 4.68629 4.68629 2 8 2C11.3137 2 14 4.68629 14 8Z" stroke="currentColor" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
                            <path d="M8 4.66667V8L10 9.33333" stroke="currentColor" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        <strong>{countdown}초</strong>
                        <span>후 이전 화면으로 이동해요</span>
                    </p>
                )}
                <div className={styles.buttons}>
                    <button type="button" className={`${styles.button} ${styles.secondaryButton}`} onClick={goHome}>
                        홈으로
                    </button>
                    <button type="button" className={`${styles.button} ${styles.primaryButton}`} onClick={goBack}>
                        이전 화면으로
                    </button>
                </div>
            </div>
        </main>
    );
}
