'use client';

import DashboardRequestCard from "@/components/owner/DashboardRequestCard";
import ownerInquiriesApi from "@/lib/api/owner/ownerInquiriesApi";
import {fetchOwnerInquirySummary, ownerInquirySummaryQueryKey} from "@/hooks/useOwnerInquirySummaryQuery";
import {InquiryStatus} from "@/enums/statuses";
import {OWNER_DASHBOARD_PATH} from "@/lib/util/constants";
import {formatReceivedTime, getInquiryAuthorName} from "@/lib/util/utils";

const inquiryPanelHref = `${OWNER_DASHBOARD_PATH}?panel=inquiries`;

const inquirySource = {
    pendingStatus: InquiryStatus.PENDING,
    countsQueryKey: ownerInquirySummaryQueryKey,
    fetchCounts: fetchOwnerInquirySummary,
    selectCounts: summary => ({total: summary.total_count, unanswered: summary.pending_count}),
    listQueryKey: ['owner', 'inquiries'],
    fetchRows: params => ownerInquiriesApi.index(params).then(response => response.data.data),
    selectRows: inquiries => inquiries.map(inquiry => ({
        id: inquiry.id,
        name: getInquiryAuthorName(inquiry),
        message: inquiry.title,
        time: formatReceivedTime(inquiry.created_at),
        isUnanswered: inquiry.status === InquiryStatus.PENDING,
    })),
};

export const inquiryEmptyText = {
    all: '아직 들어온 문의가 없어요',
    unanswered: '응답을 기다리는 문의가 없어요',
};

export default function DashboardInquiryCard({header}) {
    return (
        <DashboardRequestCard
            source={inquirySource}
            header={header}
            emptyText={inquiryEmptyText}
            confirmHrefPrefix={`${inquiryPanelHref}&inquiry_id=`}
            viewAllLabel="모든 문의 보기 →"
            viewAllHref={inquiryPanelHref}
        />
    );
}
