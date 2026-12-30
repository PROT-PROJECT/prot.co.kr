import ErrorNotice from "@/components/app/ErrorNotice";

// 회원앱, 트레이너앱 네트워크 오류 안내. Figma 네트워크오류(1:4834), 다크(31:26279) 390x844 기준
// /error/network 화면과 회원 API 가 응답 없이 실패했을 때 띄우는 NetworkErrorOverlay 가 같이 쓴다
const icon = {src: '/images/app-error/icon_wifi_off.svg', darkSrc: '/images/app-error/icon_wifi_off_dark.svg'};

// homePath, onRetry: ErrorNotice
export default function NetworkErrorNotice({homePath, onRetry}) {
    return (
        <ErrorNotice icon={icon} title="인터넷 연결이 끊겼어요" description="Wi-Fi 또는 모바일 데이터 연결을 확인해 주세요." homePath={homePath} onRetry={onRetry}/>
    );
}
