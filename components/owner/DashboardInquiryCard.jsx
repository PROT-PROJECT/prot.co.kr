'use client';

// source 에 함수가 들어 있어 서버 컴포넌트에서 넘길 수 없다. 이 파일부터 클라이언트에서 그린다
import DashboardRequestCard from "@/components/owner/DashboardRequestCard";
import ownerInquiriesApi from "@/lib/api/owner/ownerInquiriesApi";
import {fetchOwnerInquirySummary, ownerInquirySummaryQueryKey} from "@/hooks/useOwnerInquirySummaryQuery";
import {InquiryStatus} from "@/enums/statuses";
import {FormatInquiryType} from "@/enums/types";
import {OWNER_DASHBOARD_PATH} from "@/lib/util/constants";
import {formatReceivedTime, getInquiryAuthorName} from "@/lib/util/utils";

// 대시보드(1:88) 헬스장 문의 내역 카드 (03 화면별 API 97, 14). 카드 모양, 칩, 받기 전 모습은 DashboardRequestCard 가 맡는다
// 칩 숫자: GET /api/owner/inquiries/summary (total_count, pending_count. 문의 패널과 같은 쿼리). 행: GET /api/owner/inquiries?per_page=5 (미응답 칩은 status PENDING)
// 행 이름은 문의한 회원 이름(익명 문의는 '익명'), 옆 칩은 문의 유형(시안 20), 시간은 들어온 때('30분 전', '어제'), 빨간 점은 미응답 문의다
// 확인은 그 문의를 고른 문의 패널(1:2210), 모든 문의 보기는 문의 패널(1:1895)을 이 화면 위에 띄운다 (InquiryPanel)

// 문의 패널을 여는 주소 (퍼블리싱 결정 대표웹.md 경로 표). panel 값은 InquiryPanel 의 inquiryPanelKey 와 같다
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
        tag: FormatInquiryType[inquiry.type],
        // 줄에는 제목이 없어 '확인'에 올려 보면 알 수 있게 한다
        title: inquiry.title,
        time: formatReceivedTime(inquiry.created_at),
        isUnanswered: inquiry.status === InquiryStatus.PENDING,
    })),
};

// 문의가 없을 때의 안내. 문의 패널 목록도 같이 쓴다
export const inquiryEmptyText = {
    all: '아직 들어온 문의가 없어요',
    unanswered: '응답을 기다리는 문의가 없어요',
};

// header: 카드 제목 줄 (문의, 상담 탭)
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
