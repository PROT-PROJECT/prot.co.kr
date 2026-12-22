import PtBookingCancel from "@/components/user/PtBookingCancel";

// 회원앱 예약 취소. Figma PT 예약 · 취소 확인(997:20442), 다크(997:20489) 390x844 기준
// 예약 관리의 [예약 취소], 신청내역 승인 카드의 취소하기에서 들어온다. 뒤로가기와 [예약 유지]는 이전 화면으로 돌아가고, 기록이 없으면 예약 관리(/pt/requests/{id})로 간다
export default async function Page(props) {
    const params = await props.params;
    return <PtBookingCancel ptBookingId={params.id}/>;
}
