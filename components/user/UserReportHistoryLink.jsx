'use client';

import Link from "next/link";
import MenuRowContent from "@/components/app/MenuRowContent";
import {menuRowClassName} from "@/components/app/commonClassNames";
import useUserReportsQuery from "@/hooks/useUserReportsQuery";

// 마이의 신고 처리 내역 줄. 내역 API 가 없는 서버에서는 그리지 않는다
export default function UserReportHistoryLink() {
    const {data} = useUserReportsQuery();

    if (data === undefined) return null;

    return (
        <Link href="/mypage/reports" className={menuRowClassName}>
            <MenuRowContent label="신고 처리 내역"/>
        </Link>
    );
}
