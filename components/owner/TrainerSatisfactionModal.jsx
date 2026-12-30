'use client';

import {useId, useState} from "react";
import {useQuery} from "@tanstack/react-query";
import CenterModal from "@/components/app/CenterModal";
import Skeleton from "@/components/app/Skeleton";
import {OwnerFormModalHeader} from "@/components/owner/OwnerFormModalParts";
import SatisfactionInboxModal from "@/components/owner/SatisfactionInboxModal";
import {bodySmallClassName, borderColorClassName, captionClassName, primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import ownerCenterTrainersApi from "@/lib/api/owner/ownerCenterTrainersApi";

// 트레이너별 수업 만족도 (Figma '대표 웹 / 트레이너별 수업 만족도'). 회원 이름은 나오지 않는다
const brandTextClassName = 'text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-brand-primary)]';
const rowClassName = `grid grid-cols-[1.2fr_1fr_1fr_1.6fr] items-center gap-[8px] px-[12px] text-center ${borderColorClassName}`;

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
            panelClassName="flex max-h-[calc(100dvh-48px)] max-w-[760px] flex-col rounded-[var(--prot-shared-cornerradius-18,18px)] bg-[var(--prot-color-surface-default)] shadow-[0px_24px_60px_0px_rgba(23,23,23,0.28)] dark:bg-[var(--prot-dark-background-main)] dark:shadow-none"
        >
            <OwnerFormModalHeader titleId={titleId} title={<>수업 만족도<span className={`ml-[8px] rounded-[100px] bg-[rgba(245,67,54,0.12)] px-[8px] py-[3px] align-middle font-bold ${captionClassName} ${brandTextClassName}`}>대표 전용</span></>} onClose={onClose}/>

            <div className="min-h-0 overflow-y-auto px-[24px] pt-[16px] pb-[24px]">
                <p className={`font-normal break-keep ${bodySmallClassName} ${secondaryTextClassName}`}>수업 후 받은 응답입니다. 비공개 의견은 수업 당시 센터 대표만 확인할 수 있습니다.</p>

                {isLoading && <Skeleton className="mt-[16px] h-[240px] rounded-[12px]"/>}
                {data !== undefined && (
                    <>
                        <dl className={`mt-[16px] grid grid-cols-3 rounded-[12px] border py-[14px] text-center ${borderColorClassName}`}>
                            {[['응답한 회원', data.respondent_count, primaryTextClassName], ['만족', data.satisfied_count, brandTextClassName], ['불만족', data.dissatisfied_count, primaryTextClassName]].map(([label, count, colorClassName]) => (
                                <div key={label}>
                                    <dt className={`font-normal ${captionClassName} ${secondaryTextClassName}`}>{label}</dt>
                                    <dd className={`mt-[4px] font-bold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${colorClassName}`}>{`${count}명`}</dd>
                                </div>
                            ))}
                        </dl>

                        <div role="table" aria-label="트레이너별 수업 만족도" className={`mt-[16px] rounded-[12px] border ${borderColorClassName}`}>
                            <div role="row" className={`${rowClassName} h-[40px] font-bold ${captionClassName} ${secondaryTextClassName}`}>
                                <span role="columnheader">트레이너</span>
                                <span role="columnheader">만족</span>
                                <span role="columnheader">불만족</span>
                                <span role="columnheader">응답한 회원 / 만족도</span>
                            </div>
                            {data.trainers.map(trainer => (
                                <div role="row" key={trainer.id} className={`${rowClassName} min-h-[46px] border-t py-[10px] ${bodySmallClassName} ${primaryTextClassName}`}>
                                    <span role="cell" className="font-bold wrap-anywhere">{trainer.name}</span>
                                    <span role="cell">{`${trainer.satisfied_count}명`}</span>
                                    <span role="cell" className={trainer.dissatisfied_count > 0 ? `font-bold ${brandTextClassName}` : secondaryTextClassName}>{`${trainer.dissatisfied_count}명`}</span>
                                    <span role="cell" className="font-bold">
                                        {trainer.satisfied_count + trainer.dissatisfied_count === 0 ? '—' : `${trainer.satisfied_count + trainer.dissatisfied_count}명 / ${Math.round(trainer.satisfied_count / (trainer.satisfied_count + trainer.dissatisfied_count) * 1000) / 10}%`}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </>
                )}

                <div className="mt-[20px] flex justify-center gap-[8px]">
                    <button type="button" onClick={() => setIsInboxOpen(true)} disabled={!data?.trainers.length} className={`h-[40px] cursor-pointer rounded-[100px] border px-[20px] font-semibold disabled:opacity-40 ${borderColorClassName} ${bodySmallClassName} ${primaryTextClassName}`}>대표 전용 의견함</button>
                <button type="button" onClick={onClose} className={`flex h-[40px] w-[120px] cursor-pointer items-center justify-center rounded-[100px] bg-[var(--prot-color-brand-primary)] font-semibold text-white dark:bg-[var(--prot-dark-brand-primary)] ${bodySmallClassName}`}>확인</button>
                </div>
            </div>
            {isInboxOpen && <SatisfactionInboxModal isOpen onClose={() => setIsInboxOpen(false)} trainers={data.trainers}/>}
        </CenterModal>
    );
}
