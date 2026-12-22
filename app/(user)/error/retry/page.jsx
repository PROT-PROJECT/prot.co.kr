import RetryErrorNotice from "@/components/app/RetryErrorNotice";

// 회원앱 다시 시도 안내. Figma 다시시도(1:4852), 다크(31:26297) 390x844 기준
// 회원앱 페이지 어디에서도 이 화면으로 들어오는 Figma 연결이 없어 주소로만 열린다
// 아이콘, 문구, 이전 화면으로 버튼은 트레이너앱 다시 시도 화면과 같이 RetryErrorNotice 가 그린다
export default function Page() {
    return <RetryErrorNotice/>;
}
