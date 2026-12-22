import NetworkErrorNotice from "@/components/app/NetworkErrorNotice";

// 회원앱 네트워크 오류. Figma 네트워크오류(1:4834), 다크(31:26279) 390x844 기준
// 회원앱 페이지 어디에서도 이 화면으로 들어오는 Figma 연결이 없어 주소로만 열린다
// 회원 API 가 응답 없이 실패하면 이 주소로 옮기지 않고 보던 화면 위에 같은 안내를 띄운다 (NetworkErrorOverlay)
export default function Page() {
    return <NetworkErrorNotice/>;
}
