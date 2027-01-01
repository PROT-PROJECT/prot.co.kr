import {useMutation, useQueryClient} from "@tanstack/react-query";
import ContentPolicy, {CONTENT_POLICY_TITLE} from "@/components/app/ContentPolicy";
import {showAlert, showConfirm} from "@/lib/util/dialog";

// onReported: 접수 화면이 있는 앱(회원)이 넘긴다. 없으면 알림 창
export default function useReviewReport(report, onReported = null) {
    const queryClient = useQueryClient();
    const reportMutation = useMutation({
        mutationFn: report,
        onSuccess: () => {
            // 방금 받은 신고 내역(회원, 트레이너)에도 새 신고가 바로 보이게 한다
            queryClient.invalidateQueries({predicate: ({queryKey}) => queryKey[1] === 'conversation-reports'});
            if (onReported) return onReported(new Date());
            return showAlert({title: '신고가 접수됐어요', description: '운영팀이 확인한 뒤 처리할게요.'});
        },
    });

    const confirmReport = async (reviewId) => {
        const isConfirmed = await showConfirm({title: '이 리뷰를 신고할까요?', description: '운영팀이 확인한 뒤 처리해요.', confirmLabel: '신고하기', policy: {Policy: ContentPolicy, label: CONTENT_POLICY_TITLE}});
        if (isConfirmed) reportMutation.mutate(reviewId);
    };

    return {confirmReport, isReporting: reportMutation.isPending};
}
