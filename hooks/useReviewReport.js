import {useMutation} from "@tanstack/react-query";
import ContentPolicy, {CONTENT_POLICY_TITLE} from "@/components/app/ContentPolicy";
import {showAlert, showConfirm} from "@/lib/util/dialog";

export default function useReviewReport(report) {
    const reportMutation = useMutation({
        mutationFn: report,
        onSuccess: () => showAlert({title: '신고가 접수됐어요', description: '운영팀이 확인한 뒤 처리할게요.'}),
    });

    const confirmReport = async (reviewId) => {
        const isConfirmed = await showConfirm({title: '이 리뷰를 신고할까요?', description: '운영팀이 확인한 뒤 처리해요.', confirmLabel: '신고하기', policy: {Policy: ContentPolicy, label: CONTENT_POLICY_TITLE}});
        if (isConfirmed) reportMutation.mutate(reviewId);
    };

    return {confirmReport, isReporting: reportMutation.isPending};
}
