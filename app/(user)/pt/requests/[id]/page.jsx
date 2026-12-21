import PtBookingDetail from "@/components/user/PtBookingDetail";

export default async function Page(props) {
    const params = await props.params;
    return <PtBookingDetail ptBookingId={params.id}/>;
}
