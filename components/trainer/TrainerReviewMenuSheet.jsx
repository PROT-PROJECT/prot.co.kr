'use client';

import ReviewMenuSheet from "@/components/app/ReviewMenuSheet";
import trainerReviewsApi from "@/lib/api/trainer/trainerReviewsApi";
import useReviewReport from "@/hooks/useReviewReport";

export default function TrainerReviewMenuSheet({review, sheet, onSheetChange}) {
    const closeSheet = () => onSheetChange(null);
    const {confirmReport, isReporting} = useReviewReport((reviewId) => trainerReviewsApi.report(reviewId));

    const reportReview = () => {
        const reviewId = review.id;
        closeSheet();
        confirmReport(reviewId);
    };

    return <ReviewMenuSheet isOpen={sheet === 'menu'} onClose={closeSheet} isMine={false} onReport={reportReview} isReporting={isReporting}/>;
}
