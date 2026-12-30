'use client';

import {useId} from "react";
import {useQuery} from "@tanstack/react-query";
import SidePanel from "@/components/owner/SidePanel";
import OwnerPanelTitleRow from "@/components/owner/OwnerPanelTitleRow";
import Skeleton from "@/components/app/Skeleton";
import {detailPanelBodyClassName, detailPanelClassName} from "@/components/owner/TrainerUserDetailPanel";
import {panelCardClassName} from "@/components/owner/TrainerUserListPanel";
import {bodySmallClassName, borderColorClassName, captionClassName, primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import ownerCenterTrainersApi from "@/lib/api/owner/ownerCenterTrainersApi";
import {CenterTrainerStatus, FormatCenterTrainerStatus} from "@/enums/statuses";
import {FormatTrainerSpecialty} from "@/enums/types";
import {addHyphen} from "@/lib/util/utils";

// 트레이너 상세 (Figma '트레이너 상세 / 우측 패널'). 트레이너 표의 이름을 눌러 연다
export const badgeClassName = `flex-none rounded-[8px] bg-[rgba(245,67,54,0.1)] px-[8px] py-[4px] font-bold whitespace-nowrap ${captionClassName} text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-brand-primary)]`;
export const cardClassName = `mt-[12px] p-[18px] ${panelCardClassName}`;
export const cardTitleClassName = `font-extrabold ${bodySmallClassName} ${primaryTextClassName}`;
export const secondaryButtonClassName = `mt-[16px] flex h-[44px] w-full cursor-pointer items-center justify-center rounded-[12px] border font-bold ${borderColorClassName} ${bodySmallClassName} ${primaryTextClassName}`;

// 연락처 '010-••••-2740'
const maskContact = (contact) => (contact === null ? '-' : addHyphen(contact).replace(/-\d+-/, '-••••-'));

function Row({label, children}) {
    return (
        <div className="flex items-start justify-between gap-[12px]">
            <dt className={`flex-none font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{label}</dt>
            <dd className={`min-w-0 text-right font-bold wrap-anywhere ${bodySmallClassName} ${primaryTextClassName}`}>{children}</dd>
        </div>
    );
}

// centerTrainer: 트레이너 표에서 고른 행 (처음 열기 전이면 null)
export default function TrainerDetailPanel({isOpen, onClose, centerTrainer, onOpenUsers, onOpenOpinions, onEdit}) {
    const titleId = useId();
    const id = centerTrainer === null ? null : centerTrainer.id;
    const {data: center} = useOwnerCenterQuery();
    const detailQuery = useQuery({
        queryKey: ['owner', 'center-trainers', id, 'detail'],
        queryFn: () => ownerCenterTrainersApi.show(id).then(response => response.data.data),
        enabled: isOpen && id !== null,
        placeholderData: undefined,
    });
    // 만족도 창과 같은 값을 쓴다. 응답이 없는 퇴사 트레이너는 목록에 없어 0명이다
    const satisfactionQuery = useQuery({
        queryKey: ['owner', 'center-trainers', 'satisfaction'],
        queryFn: () => ownerCenterTrainersApi.satisfaction().then(response => response.data.data),
        enabled: isOpen,
    });
    const detail = detailQuery.data;
    const satisfaction = satisfactionQuery.data?.trainers.find(trainer => trainer.id === id);

    return (
        <SidePanel isOpen={isOpen} onClose={onClose} closeOnDimClick dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy={titleId} panelClassName={detailPanelClassName} resetScrollOnOpen>
            {centerTrainer !== null && (
                <div className={detailPanelBodyClassName}>
                    <OwnerPanelTitleRow titleId={titleId} title="트레이너 상세" onBack={onClose}/>

                    <section className={`${cardClassName} mt-[20px]`}>
                        <div className="flex items-start justify-between gap-[12px]">
                            <h3 className={`min-w-0 font-extrabold wrap-anywhere text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>{centerTrainer.trainer.name}</h3>
                            <span className={badgeClassName}>{centerTrainer.status === CenterTrainerStatus.ACTIVE ? '근무 중' : FormatCenterTrainerStatus[centerTrainer.status]}</span>
                        </div>
                        <p className={`mt-[4px] font-normal ${captionClassName} ${secondaryTextClassName}`}>{center?.name}</p>
                        <dl className={`mt-[14px] flex flex-col gap-[12px] border-t pt-[14px] ${borderColorClassName}`}>
                            {detailQuery.isLoading ? <Skeleton className="h-[44px] rounded-[8px]"/> : detail !== undefined && (
                                <>
                                    <Row label="전문 분야">{detail.specialties.map(value => FormatTrainerSpecialty[value]).join(' / ') || '-'}</Row>
                                    <Row label="경력">{detail.career_years === null ? '-' : `${detail.career_years}년`}</Row>
                                </>
                            )}
                            <Row label="연락처">{maskContact(centerTrainer.trainer.contact)}</Row>
                        </dl>
                    </section>

                    <section className={cardClassName}>
                        <h3 className={cardTitleClassName}>오늘의 운영 현황</h3>
                        <dl className="mt-[14px] flex flex-col gap-[12px]">
                            {detailQuery.isLoading ? <Skeleton className="h-[44px] rounded-[8px]"/> : detail !== undefined && (
                                <>
                                    <Row label="근무 시간">{detail.work_hours.map(hours => `${hours.start_time.slice(0, 5)} – ${hours.end_time.slice(0, 5)}`).join(', ') || '-'}</Row>
                                    <Row label="오늘 PT">{`완료 ${detail.completed_count}건 / 예정 ${detail.scheduled_count}건`}</Row>
                                </>
                            )}
                            <Row label="담당 회원">{`${centerTrainer.user_count}명`}</Row>
                        </dl>
                        <button type="button" onClick={() => onOpenUsers(centerTrainer)} className={secondaryButtonClassName}>담당 회원 보기</button>
                    </section>

                    <section className={cardClassName}>
                        <div className="flex items-center justify-between gap-[12px]">
                            <h3 className={cardTitleClassName}>수업 만족도</h3>
                            <span className={badgeClassName}>대표 전용</span>
                        </div>
                        <dl className="mt-[14px]">
                            {satisfactionQuery.isLoading ? <Skeleton className="h-[20px] rounded-[8px]"/> : satisfactionQuery.data !== undefined && (
                                <Row label={`${center?.name ?? '센터'} 응답 ${(satisfaction?.satisfied_count ?? 0) + (satisfaction?.dissatisfied_count ?? 0)}명`}>{`만족 ${satisfaction?.satisfied_count ?? 0}명 / 불만족 ${satisfaction?.dissatisfied_count ?? 0}명`}</Row>
                            )}
                        </dl>
                        <button type="button" aria-haspopup="dialog" onClick={onOpenOpinions} className={secondaryButtonClassName}>대표 전용 의견함</button>
                    </section>

                    <button type="button" aria-haspopup="dialog" onClick={() => onEdit(centerTrainer)} className={`mt-[16px] flex h-[48px] w-full cursor-pointer items-center justify-center rounded-[12px] bg-[var(--prot-color-brand-primary)] font-bold ${bodySmallClassName} text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]`}>트레이너 정보 수정</button>
                </div>
            )}
        </SidePanel>
    );
}
