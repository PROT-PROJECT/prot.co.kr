import PtBookingDetail from "@/components/user/PtBookingDetail";

// 회원앱 PT 예약 한 건. 승인 대기는 예약 상세(Figma PT 예약 · 승인 대기 997:20072), 확정은 예약 관리(PT 예약 · 확정 및 관리 997:20176)다
// 제목이 예약 상태에 따라 바뀌어 머리줄도 PtBookingDetail 이 그린다. 뒤로가기는 이전 화면으로 돌아가고, 기록이 없으면 신청내역(/pt/requests)으로 간다
export default async function Page(props) {
    const params = await props.params;
    return <PtBookingDetail ptBookingId={params.id}/>;
}
