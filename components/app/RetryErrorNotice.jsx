import ErrorNotice from "@/components/app/ErrorNotice";

// 회원앱, 트레이너앱 다시 시도 안내. Figma 다시시도(1:4852), 다크(31:26297) 390x844 기준
// 회원앱 /error/retry 와 트레이너앱 /trainer/error/retry 화면이 같이 쓴다. API 가 서버 오류(5xx)나 없는 항목(404)으로 실패하면 axiosInstance 가 그 앱의 화면으로 보낸다
// [다시 시도] 는 이전 화면으로 돌아간다. 5xx 는 실패한 화면이 다시 받아 오고, 404 는 그 화면을 기록에서 지워 두어(axiosInstance) 그 앞 화면으로 간다
const icon = {src: '/images/app-error/icon_refresh.svg', darkSrc: '/images/app-error/icon_refresh_dark.svg'};

// homePath: 돌아갈 기록이 없을 때 갈 홈 (ErrorNotice)
export default function RetryErrorNotice({homePath}) {
    return (
        <ErrorNotice icon={icon} title="요청을 처리하지 못했어요" description="잠시 후 다시 시도해 주세요." homePath={homePath}/>
    );
}
