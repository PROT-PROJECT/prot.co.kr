'use client';

import Link from "next/link";
import MenuRowContent from "@/components/app/MenuRowContent";
import {menuRowClassName} from "@/components/app/commonClassNames";
import useTrainerReportsQuery from "@/hooks/useTrainerReportsQuery";

// 계정 관리의 신고 처리 내역 줄. 내역 API 가 없는 서버에서는 그리지 않는다
export default function TrainerReportHistoryLink() {
    const {data} = useTrainerReportsQuery();

    if (data === undefined) return null;

    return (
        <Link href="/trainer/mypage/reports" className={`mt-[8px] ${menuRowClassName}`}>
            <MenuRowContent label="신고 처리 내역"/>
        </Link>
    );
}
