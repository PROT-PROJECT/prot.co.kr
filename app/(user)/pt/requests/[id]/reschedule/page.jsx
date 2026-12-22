import PtBookingRescheduleForm from "@/components/user/PtBookingRescheduleForm";

// 회원앱 일정 변경. Figma PT 예약 · 일정 변경(997:20280), 다크(997:20361) 390x844 기준
// 예약 관리의 [일정 변경]과 신청내역 카드의 변경하기에서 들어온다. 머리줄, 본문, 아래 [변경 신청] 줄은 PtBookingRescheduleForm 이 그린다
// 뒤로가기는 이전 화면으로 돌아가고, 기록이 없으면 예약 관리(/pt/requests/{id})로 간다
export default async function Page(props) {
    const params = await props.params;
    return <PtBookingRescheduleForm ptBookingId={params.id}/>;
}
