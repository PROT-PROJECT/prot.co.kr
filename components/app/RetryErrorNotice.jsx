import ErrorNotice from "@/components/app/ErrorNotice";

// 회원앱, 트레이너앱 다시 시도 안내. Figma 다시시도(1:4852), 다크(31:26297) 390x844 기준
// 회원앱 /error/retry 와 트레이너앱 /trainer/error/retry 화면이 같이 쓴다. API 가 서버 오류(5xx)나 없는 항목(404)으로 실패하면 axiosInstance 가 그 앱의 화면으로 보낸다
// Figma 에 다시 불러오는 버튼은 없고, 버튼은 이전 화면으로 돌아가기(BACK) 하나다
const icon = {src: '/images/app-error/icon_refresh.svg', darkSrc: '/images/app-error/icon_refresh_dark.svg'};

// homePath: 돌아갈 기록이 없을 때 갈 홈 (ErrorNotice)
export default function RetryErrorNotice({homePath}) {
    return (
        <ErrorNotice icon={icon} title="다시 시도해주세요" description="예상치 못한 오류가 발생했어요" homePath={homePath}/>
    );
}
