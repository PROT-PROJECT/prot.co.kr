import ConsultationDetail from "@/components/user/ConsultationDetail";

// 상담 신청 상세 (Figma 'PT 상담 / 대기, 승인, 반려'). 뒤로가기는 이전 화면으로, 기록이 없으면 신청 내역으로 간다
export default async function Page(props) {
    const params = await props.params;
    return <ConsultationDetail consultationId={params.id}/>;
}
