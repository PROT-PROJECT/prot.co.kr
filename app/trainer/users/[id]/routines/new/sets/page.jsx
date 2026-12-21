import RoutineSetForm from "@/components/trainer/RoutineSetForm";

export default async function Page(props) {
    const params = await props.params;
    return <RoutineSetForm centerUserId={params.id}/>;
}
