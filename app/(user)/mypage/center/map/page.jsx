import CenterMapScreen from "@/components/app/CenterMapScreen";

// 회원앱 마이 헬스장 변경의 길찾기(지도에서 고른 센터 확인). Figma 에 없는 화면이라 가입 흐름의 길찾기(1:3831), 다크(31:21990)를 그대로 쓴다 (사용자 지시 11-25)
// 보여줄 센터는 마이 헬스장 변경(/mypage/center)이 넘긴 주소의 center_id 다. 뒤로가기는 이전 화면으로 돌아가고, 기록이 없거나 center_id 가 없으면 그 화면으로 간다
// 자세히보기 시트의 이 센터 선택하기는 지금 센터를 바꾸고(POST /api/center-users) 마이로 간다
//   헬스장을 바꾸는 흐름(/mypage/center 아래)의 끝이라 그 기록을 되감는다. 마이에서 들어왔으면 그 마이 기록으로 돌아가 마이에서 뒤로가기로 검색, 길찾기에 돌아오지 않는다 (useExitFlow)
export default function Page() {
    return <CenterMapScreen fallbackHref="/mypage/center" selectHref="/mypage" flowPath="/mypage/center"/>;
}
