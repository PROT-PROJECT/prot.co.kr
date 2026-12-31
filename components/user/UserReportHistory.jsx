'use client';

import ReportHistory from "@/components/app/ReportHistory";
import useUserReportsQuery from "@/hooks/useUserReportsQuery";
import conversationsApi from "@/lib/api/conversationsApi";

export default function UserReportHistory() {
    return <ReportHistory query={useUserReportsQuery()} queryKey={['user', 'conversation-reports']} onAppeal={conversationsApi.appealReport} backHref="/mypage" backLabel="마이로 돌아가기"/>;
}
