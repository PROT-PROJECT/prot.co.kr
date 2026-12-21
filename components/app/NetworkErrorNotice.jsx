import ErrorNotice from "@/components/app/ErrorNotice";

const icon = {src: '/images/app-error/icon_wifi_off.svg', darkSrc: '/images/app-error/icon_wifi_off_dark.svg'};

export default function NetworkErrorNotice({homePath}) {
    return (
        <ErrorNotice icon={icon} title="인터넷 연결이 끊겼어요" description="모바일 데이터 및 Wi-Fi를 확인해주세요!" homePath={homePath}/>
    );
}
