import RootErrorNotice from "@/components/RootErrorNotice";

// 없는 주소로 들어왔을 때 보여 주는 화면 (회원앱, 트레이너앱, 대표 웹, 관리자 공통). 모양은 오류 화면과 같이 RootErrorNotice 가 그린다
// 오류가 아니라서 오류 기록(clientErrors)과 60초 뒤 자동 이동은 두지 않는다
export default function NotFound() {
    return (
        <RootErrorNotice
            title="페이지를 찾을 수 없어요"
            description={<>주소가 바뀌었거나 없는 페이지예요<br/>주소를 다시 확인해주세요</>}
        />
    );
}
