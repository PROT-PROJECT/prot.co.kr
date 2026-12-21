import PtBookingRescheduleForm from "@/components/user/PtBookingRescheduleForm";

export default async function Page(props) {
    const params = await props.params;
    return <PtBookingRescheduleForm ptBookingId={params.id}/>;
}
