'use client';

import ReportHistory from "@/components/app/ReportHistory";
import useTrainerReportsQuery from "@/hooks/useTrainerReportsQuery";
import trainerConversationsApi from "@/lib/api/trainer/trainerConversationsApi";

// 트레이너 '메시지 / 신고 처리 내역'
export default function TrainerReportHistory() {
    return <ReportHistory query={useTrainerReportsQuery()} queryKey={['trainer', 'conversation-reports']} onAppeal={trainerConversationsApi.appealReport} backHref="/trainer/mypage/account" backLabel="계정 관리로 돌아가기" getReviewTitle={() => '받은 후기'}/>;
}
