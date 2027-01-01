import MyContract from "@/components/contract/MyContract";

export const metadata = {
    title: '계약서',
};

export default async function Page({params}) {
    const {id} = await params;
    return <MyContract id={id}/>;
}
