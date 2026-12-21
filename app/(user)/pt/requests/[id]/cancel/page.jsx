import PtBookingCancel from "@/components/user/PtBookingCancel";

export default async function Page(props) {
    const params = await props.params;
    return <PtBookingCancel ptBookingId={params.id}/>;
}
