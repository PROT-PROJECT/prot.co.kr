'use client';

import {useId, useState} from "react";
import {useQuery} from "@tanstack/react-query";
import CenterModal from "@/components/app/CenterModal";
import Skeleton from "@/components/app/Skeleton";
import OwnerCurrentCenterName from "@/components/owner/OwnerCurrentCenterName";
import SatisfactionInboxModal from "@/components/owner/SatisfactionInboxModal";
import {bodySmallClassName, borderColorClassName, primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import ownerCenterTrainersApi from "@/lib/api/owner/ownerCenterTrainersApi";

// 트레이너별 수업 만족도 (Figma '대표 웹 / 트레이너별 수업 만족도'). 회원 이름은 나오지 않는다
const brandTextClassName = 'text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-brand-primary)]';
const fillClassName = 'bg-[var(--prot-color-supporting-f7f7f7)] dark:bg-[#303030]';
const rowClassName = `grid grid-cols-[1.2fr_1fr_1fr_1.6fr] items-center gap-[8px] px-[20px] text-center ${borderColorClassName}`;

// inboxTrainer({id, name}): 트레이너 상세의 '대표 전용 의견함'으로 열면 요약 없이 그 트레이너의 의견함을 바로 연다
export default function TrainerSatisfactionModal({isOpen, onClose, inboxTrainer = null}) {
    const titleId = useId();
    const [isInboxOpen, setIsInboxOpen] = useState(false);
    const {data, isLoading} = useQuery({
        queryKey: ['owner', 'center-trainers', 'satisfaction'],
        queryFn: () => ownerCenterTrainersApi.satisfaction().then(res => res.data.data),
        enabled: isOpen,
        staleTime: 0,
    });

    if (isOpen && inboxTrainer !== null) {
        // 응답이 없는 퇴사 트레이너는 요약에 없어 선택 목록에 넣어 준다
        const trainers = data?.trainers ?? [];
        const options = trainers.some(trainer => trainer.id === inboxTrainer.id) ? trainers : [inboxTrainer, ...trainers];

        return <SatisfactionInboxModal isOpen onClose={onClose} trainers={options} initialTrainerId={inboxTrainer.id}/>;
    }

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={onClose}
            closeOnDimClick
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName="flex max-h-[calc(100dvh-48px)] max-w-[968px] flex-col rounded-[24px] bg-[var(--prot-color-surface-default)] shadow-[0px_20px_50px_0px_rgba(23,23,23,0.18)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-none"
        >
            <div className="flex min-h-0 flex-col gap-[24px] overflow-y-auto px-[32px] pt-[32px] pb-[28px]">
                <div>
                    <div className="flex items-center gap-[12px]">
                        <h2 id={titleId} className={`text-[24px] leading-[34px] font-bold tracking-[-0.015em] ${primaryTextClassName}`}>수업 만족도</h2>
                        <span className={`rounded-[100px] bg-[rgba(245,67,54,0.08)] px-[10px] py-[3px] text-[13px] leading-[18px] font-semibold ${brandTextClassName}`}>대표 전용</span>
                        <button type="button" aria-label="닫기" onClick={onClose} className={`ml-auto flex size-[24px] flex-none cursor-pointer items-center justify-center ${primaryTextClassName}`}>
                            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
                        </button>
                    </div>
                    <p className={`mt-[8px] font-medium break-keep ${bodySmallClassName} ${secondaryTextClassName}`}><OwnerCurrentCenterName separator="에서 "/>진행한 수업의 응답입니다. 비공개 의견은 수업 당시 센터 대표만 확인할 수 있습니다.</p>
                </div>

                {isLoading && <Skeleton className="h-[240px] flex-none rounded-[16px]"/>}
                {data !== undefined && (
                    <>
                        <dl className={`grid h-[88px] flex-none grid-cols-3 items-center rounded-[16px] text-center ${fillClassName}`}>
                            {[['응답한 회원', data.respondent_count, primaryTextClassName], ['만족', data.satisfied_count, brandTextClassName], ['불만족', data.dissatisfied_count, primaryTextClassName]].map(([label, count, colorClassName]) => (
                                <div key={label} className={`border-l first:border-l-0 ${borderColorClassName}`}>
                                    <dt className={`font-medium ${bodySmallClassName} ${secondaryTextClassName}`}>{label}</dt>
                                    <dd className={`mt-[4px] text-[23px] leading-[30px] font-bold tracking-[-0.03em] ${colorClassName}`}>{`${count}명`}</dd>
                                </div>
                            ))}
                        </dl>

                        <div role="table" aria-label="트레이너별 수업 만족도" className={`flex-none overflow-hidden rounded-[16px] border ${borderColorClassName}`}>
                            <div role="row" className={`${rowClassName} h-[46px] text-[14px] leading-[22px] font-semibold ${fillClassName} ${secondaryTextClassName}`}>
                                <span role="columnheader">트레이너</span>
                                <span role="columnheader">만족</span>
                                <span role="columnheader">불만족</span>
                                <span role="columnheader">응답한 회원 / 만족도</span>
                            </div>
                            {data.trainers.map(trainer => (
                                <div role="row" key={trainer.id} className={`${rowClassName} min-h-[61.2px] border-t py-[10px] text-[16px] leading-[22px] font-medium ${primaryTextClassName}`}>
                                    <span role="cell" className="font-semibold wrap-anywhere">{trainer.name}</span>
                                    <span role="cell">{`${trainer.satisfied_count}명`}</span>
                                    <span role="cell" className={trainer.dissatisfied_count > 0 ? `font-semibold ${brandTextClassName}` : secondaryTextClassName}>{`${trainer.dissatisfied_count}명`}</span>
                                    <span role="cell" className={`font-semibold ${bodySmallClassName}`}>
                                        {trainer.satisfied_count + trainer.dissatisfied_count === 0 ? '—' : `${trainer.satisfied_count + trainer.dissatisfied_count}명 / ${Math.round(trainer.satisfied_count / (trainer.satisfied_count + trainer.dissatisfied_count) * 1000) / 10}%`}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </>
                )}

                <div className="flex justify-center gap-[12px]">
                    <button type="button" onClick={() => setIsInboxOpen(true)} disabled={!data?.trainers.length} className={`h-[44px] min-w-[128px] cursor-pointer rounded-[22px] border px-[16px] font-semibold disabled:opacity-40 ${borderColorClassName} ${bodySmallClassName} ${primaryTextClassName}`}>대표 전용 의견함</button>
                    <button type="button" onClick={onClose} className={`h-[44px] w-[128px] cursor-pointer rounded-[22px] bg-[var(--prot-color-brand-primary)] font-semibold text-white dark:bg-[var(--prot-dark-brand-primary)] ${bodySmallClassName}`}>확인</button>
                </div>
            </div>
            {isInboxOpen && <SatisfactionInboxModal isOpen onClose={() => setIsInboxOpen(false)} trainers={data.trainers}/>}
        </CenterModal>
    );
}
