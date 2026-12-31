'use client';

import Link from "next/link";
import useMyPaymentsQuery from "@/hooks/useMyPaymentsQuery";

export default function MyPaymentsLink({className}) {
    const {data} = useMyPaymentsQuery();

    if (data === undefined) return null;

    return <Link href="/mypage/payments" className={className}>결제·환불 내역</Link>;
}
