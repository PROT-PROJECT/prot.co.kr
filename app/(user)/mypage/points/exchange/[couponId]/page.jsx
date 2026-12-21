import CouponExchangeConfirm from "@/components/user/CouponExchangeConfirm";

export default async function Page(props) {
    const params = await props.params;
    return <CouponExchangeConfirm couponId={params.couponId}/>;
}
