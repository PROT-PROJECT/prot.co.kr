import {useEffect, useState} from "react";

// 앱이 도는 기기 종류. 'ios', 'android' 이고 웹 브라우저는 'web' 이다 (Capacitor.getPlatform). 그린 뒤에야 알 수 있어서 알기 전에는 null 이다
// 체크인 화면(CheckInBoard)이 QR 체크인 줄과 비콘 체크인 안내 중 무엇을 그릴지, 안내 모달이 기기마다 다른 설정 방법을 고를 때 쓴다
export default function useAppPlatform() {
    const [platform, setPlatform] = useState(null);

    useEffect(() => {
        import("@capacitor/core").then(({Capacitor}) => setPlatform(Capacitor.getPlatform()));
    }, []);

    return platform;
}
