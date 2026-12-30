'use client';

// source 에 함수가 들어 있어 서버 컴포넌트에서 넘길 수 없다. 이 파일부터 클라이언트에서 그린다
import {useState} from "react";
import ConsultationDetailPanel from "@/components/owner/ConsultationDetailPanel";
import DashboardRequestCard from "@/components/owner/DashboardRequestCard";
import ownerConsultationsApi from "@/lib/api/owner/ownerConsultationsApi";
import {ConsultationStatus} from "@/enums/statuses";
import {FormatConsultationPurpose} from "@/enums/types";
import {formatMonthDayTime, formatReceivedTime} from "@/lib/util/utils";

// 대시보드(1:88) 회원 상담 신청 내역 카드 (03 화면별 API 97, 05). 카드 모양, 칩, 받기 전 모습은 DashboardRequestCard 가 맡는다
// 칩 숫자: GET /api/owner/consultations/counts (total, statuses.PENDING). 행: GET /api/owner/consultations?per_page=5 (미응답 칩은 status PENDING)
// 행 이름은 신청한 회원 이름, 내용은 Figma(1:427)대로 희망 일시와 상담 종류('5월 21일 11:00 · PT 등록 상담'), 시간은 신청한 때('30분 전', '어제'), 빨간 점은 미응답 신청이다
//   요청 사항 글은 확인 버튼이 여는 패널에서 본다
// 행의 확인은 대시보드 위에 상담 신청 화면과 같은 상담 신청 확인 패널(ConsultationDetailPanel)을 띄운다 (사용자 지시 12-01, 대표-5). 모든 신청 보기는 상담 신청 화면으로 간다
//   문의 카드는 주소(?panel=)로 문의 패널을 열지만, 상담 패널은 상담 신청 화면처럼 화면 상태로 열어서 새로고침하면 닫힌다. 패널에서 수락, 반려하면 이 카드의 칩 숫자와 행도 다시 받는다

const consultationSource = {
    pendingStatus: ConsultationStatus.PENDING,
    countsQueryKey: ['owner', 'consultations', 'counts'],
    fetchCounts: () => ownerConsultationsApi.counts().then(response => response.data.data),
    selectCounts: counts => ({total: counts.total, unanswered: counts.statuses[ConsultationStatus.PENDING]}),
    listQueryKey: ['owner', 'consultations'],
    fetchRows: params => ownerConsultationsApi.index(params).then(response => response.data.data),
    selectRows: consultations => consultations.map(consultation => ({
        id: consultation.id,
        name: consultation.center_user.name,
        message: `${formatMonthDayTime(consultation.visited_at)} · ${FormatConsultationPurpose[consultation.purpose]} 상담`,
        time: formatReceivedTime(consultation.created_at),
        isUnanswered: consultation.status === ConsultationStatus.PENDING,
        consultation,
    })),
};

const emptyText = {
    all: '아직 들어온 상담 신청이 없어요',
    unanswered: '응답을 기다리는 상담 신청이 없어요',
};

// header: 카드 제목 줄 (문의, 상담 탭)
export default function DashboardConsultationCard({header}) {
    const [isDetailPanelOpen, setIsDetailPanelOpen] = useState(false);
    // 패널에 띄운 상담 신청. 닫히는 동안에도 내용이 남게 닫을 때 비우지 않는다 (상담 신청 화면과 같다)
    const [selectedConsultation, setSelectedConsultation] = useState(null);

    const openDetailPanel = row => {
        setSelectedConsultation(row.consultation);
        setIsDetailPanelOpen(true);
    };

    return (
        <>
            <DashboardRequestCard
                source={consultationSource}
                header={header}
                emptyText={emptyText}
                onConfirm={openDetailPanel}
                viewAllLabel="모든 신청 보기 →"
                viewAllHref="/owner/consultations"
            />
            <ConsultationDetailPanel consultation={selectedConsultation} isOpen={isDetailPanelOpen} onClose={() => setIsDetailPanelOpen(false)}/>
        </>
    );
}
