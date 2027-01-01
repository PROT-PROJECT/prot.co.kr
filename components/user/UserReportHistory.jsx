'use client';

import ReportHistory from "@/components/app/ReportHistory";
import useUserReportsQuery from "@/hooks/useUserReportsQuery";
import conversationsApi from "@/lib/api/conversationsApi";

const getReviewTitle = report => (report.trainer_name ? `${report.trainer_name} 트레이너 후기` : '후기');

export default function UserReportHistory() {
    return <ReportHistory query={useUserReportsQuery()} queryKey={['user', 'conversation-reports']} onAppeal={conversationsApi.appealReport} backHref="/mypage" backLabel="마이로 돌아가기" getReviewTitle={getReviewTitle} hasDetail/>;
}
