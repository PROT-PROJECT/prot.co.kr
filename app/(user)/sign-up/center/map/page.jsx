import CenterMapScreen from "@/components/app/CenterMapScreen";

// 회원앱 가입 흐름의 길찾기(지도에서 센터 고르기). Figma 길찾기(1:3831), 다크(31:21990) 390x844 기준
// 화면 본문은 마이 헬스장 변경의 길찾기와 같이 쓰는 CenterMapScreen 이 그린다. 보여 줄 센터는 센터 선택이 넘긴 주소의 center_id 다
// 뒤로가기는 Figma 에 연결이 없어서 이전 화면으로 돌아가고, 기록이 없거나 center_id 가 없으면 이 화면으로 오는 센터 선택(1:4053, /sign-up/center)으로 간다
// 자세히보기 시트의 이 센터 선택하기는 회원 센터 고르기(POST /api/center-users)를 부른 뒤 Figma 연결대로 홈(1:5768)으로 간다
//   가입 흐름의 끝이라 센터 선택(/sign-up/center 아래)의 기록을 되감아 그 자리를 홈으로 바꾼다. 홈에서 뒤로가기로 센터 선택에 돌아오지 않는다 (useExitFlow)
export default function Page() {
    return <CenterMapScreen fallbackHref="/sign-up/center" selectHref="/home" flowPath="/sign-up/center"/>;
}
