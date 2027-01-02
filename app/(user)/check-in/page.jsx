import CheckInBoard from "@/components/user/CheckInBoard";
import {growthScreenClassName} from "@/components/user/GrowthScreenParts";
import {RewardScreenHeader} from "@/components/user/RewardScreenParts";
import {CHECK_IN_CODE_PARAM} from "@/lib/util/constants";

// 회원앱 체크인. Figma 체크인_회원(1:5858), 다크 체크인_회원(31:22750) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// 출석 달력과 최근 출석은 CheckInBoard 가 출석 API(GET /api/check-ins)로 그린다. 이전 달, 다음 달은 Figma 클릭 연결이 없지만 고른 달을 다시 부른다
// 뒤로가기는 이전 화면으로 돌아가고, 기록이 없으면 이 화면으로 오는 홈(홈_회원 체크인 카드)으로 간다
// Figma 본문 아래(y 939 부터)에 루틴 목록 행 2개(31:50314, 31:50339)가 있지만 프레임 렌더에 보이지 않아서 넣지 않았다
// 비콘이 없는 센터는 센터 체크인 QR 로 체크인한다. 휴대폰 카메라 앱으로 QR 을 찍어 열면 주소의 코드 값(?check_in_code=)도 넘긴다 (QrCheckIn, 사용자 지시 11-30, 12-11)
// 고른 달(?month=)을 searchParams 로 읽어 넘긴다. searchParams 를 읽으면 요청마다 그리는 동적 페이지가 되어, 첫 HTML 에 정적 페이지의 Suspense 대체 화면이 아니라 그 달의 달력이 나온다
//   (정적 페이지면 useSearchParams 를 쓰는 달력이 대체 화면으로 나가고, 하이드레이션 뒤 달마다 다른 줄 수로 바뀌어 최근 출석이 움직인다)
export default async function Page(props) {
    const searchParams = await props.searchParams;
    return (
        <div className={growthScreenClassName}>
            <RewardScreenHeader title="체크인" fallbackHref="/home"/>

            <CheckInBoard month={searchParams.month} checkInCode={searchParams[CHECK_IN_CODE_PARAM]}/>
        </div>
    );
}
