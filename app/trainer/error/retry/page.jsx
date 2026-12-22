import RetryErrorNotice from "@/components/app/RetryErrorNotice";
import {AUTH_GUARDS} from "@/lib/util/constants";

// 트레이너앱 다시 시도 안내. 트레이너앱 Figma 에 오류 화면이 없어 회원앱 다시시도(1:4852)를 같이 쓴다 (정해야할것 트레이너연동-3)
// 트레이너 API 가 서버 오류(5xx)나 없는 항목(404)으로 실패하면 axiosInstance 가 이 화면으로 보낸다. 이전 화면으로는 돌아갈 기록이 없으면 트레이너 홈으로 간다
export default function Page() {
    return <RetryErrorNotice homePath={AUTH_GUARDS.trainer.homePath}/>;
}
