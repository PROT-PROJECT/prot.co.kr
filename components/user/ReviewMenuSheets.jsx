'use client';

import {useState} from "react";
import {useRouter} from "next/navigation";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import ReviewMenuSheet from "@/components/app/ReviewMenuSheet";
import UserReportReceived from "@/components/user/UserReportReceived";
import reviewsApi from "@/lib/api/reviewsApi";
import {showConfirm} from "@/lib/util/dialog";
import useReviewReport from "@/hooks/useReviewReport";

export default function ReviewMenuSheets({review, sheet, onSheetChange}) {
    const router = useRouter();
    const queryClient = useQueryClient();

    const closeSheet = () => onSheetChange(null);

    const deleteMutation = useMutation({
        mutationFn: (reviewId) => reviewsApi.destroy(reviewId),
        onSuccess: () => queryClient.invalidateQueries({queryKey: ['trainers']}),
    });

    const [reportedAt, setReportedAt] = useState(null);
    const {confirmReport, isReporting} = useReviewReport((reviewId) => reviewsApi.report(reviewId), setReportedAt);

    const editReview = () => {
        closeSheet();
        router.push(`/pt/satisfaction/${review.lesson_id}`);
    };

    const confirmDelete = async () => {
        const reviewId = review.id;
        closeSheet();
        const isConfirmed = await showConfirm({title: '리뷰를 삭제할까요?', description: '삭제한 리뷰는 되돌릴 수 없어요.', confirmLabel: '삭제하기', isDestructive: true});
        if (isConfirmed) deleteMutation.mutate(reviewId);
    };

    const reportReview = () => {
        const reviewId = review.id;
        closeSheet();
        confirmReport(reviewId);
    };

    const isDeleting = review !== null && (deleteMutation.isPending || (deleteMutation.isSuccess && deleteMutation.variables === review.id));

    return (
        <>
            <ReviewMenuSheet
                isOpen={sheet === 'menu'}
                onClose={closeSheet}
                isMine={review !== null && review.is_mine === 1}
                onEdit={editReview}
                onDelete={confirmDelete}
                isDeleting={isDeleting}
                onReport={reportReview}
                isReporting={isReporting}
            />
            {reportedAt && <UserReportReceived target="트레이너 후기" reportedAt={reportedAt} onClose={() => setReportedAt(null)}/>}
        </>
    );
}
