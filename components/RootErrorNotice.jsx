'use client'
import "@/public/css/prot-tokens.css";
import {useEffect, useState, useSyncExternalStore} from "react";
import {usePathname} from "next/navigation";
import Img from "@/components/Img";
import {hideSplashScreen} from "@/lib/util/splashScreen";
import {getHomePathByPathname, hasBackHistory} from "@/lib/util/utils";
import styles from "@/components/RootErrorNotice.module.css";

const subscribePopState = (onChange) => {
    window.addEventListener('popstate', onChange);
    return () => window.removeEventListener('popstate', onChange);
};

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
