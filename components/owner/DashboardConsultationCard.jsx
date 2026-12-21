'use client';

import {useState} from "react";
import ConsultationDetailPanel from "@/components/owner/ConsultationDetailPanel";
import DashboardRequestCard from "@/components/owner/DashboardRequestCard";
import ownerConsultationsApi from "@/lib/api/owner/ownerConsultationsApi";
import {ConsultationStatus} from "@/enums/statuses";
import {FormatConsultationPurpose} from "@/enums/types";
import {formatReceivedTime} from "@/lib/util/utils";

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
        message: consultation.description ?? FormatConsultationPurpose[consultation.purpose],
        time: formatReceivedTime(consultation.created_at),
        isUnanswered: consultation.status === ConsultationStatus.PENDING,
        consultation,
    })),
};

const emptyText = {
    all: '아직 들어온 상담 신청이 없어요',
    unanswered: '응답을 기다리는 상담 신청이 없어요',
};

export default function DashboardConsultationCard({header}) {
    const [isDetailPanelOpen, setIsDetailPanelOpen] = useState(false);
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
