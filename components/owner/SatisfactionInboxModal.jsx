'use client';

import {useId, useState} from "react";
import {useQuery} from "@tanstack/react-query";
import CenterModal from "@/components/app/CenterModal";
import Skeleton from "@/components/app/Skeleton";
import {bodySmallClassName, borderColorClassName, captionClassName, primaryTextClassName, secondaryTextClassName, dialogTitleClassName} from "@/components/owner/ownerClassNames";
import ownerCenterTrainersApi from "@/lib/api/owner/ownerCenterTrainersApi";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";

// 대표 전용 의견함 (Figma 2186:59412, 조회 실패 2186:59642)
const filters = [
    {key: 'all', label: '전체 응답', match: () => true},
    {key: 'with', label: '의견 있음', match: row => Boolean(row.opinion)},
    {key: 'without', label: '의견 없음', match: row => !row.opinion},
];

const chipClassName = `h-[40px] min-w-0 cursor-pointer rounded-[12px] border font-bold ${bodySmallClassName}`;

export default function SatisfactionInboxModal({isOpen, onClose, trainers, initialTrainerId = null}) {
    const titleId = useId();
    const {data: center} = useOwnerCenterQuery();
    const [trainerId, setTrainerId] = useState(initialTrainerId);
    const [filterKey, setFilterKey] = useState('all');
    const selectedId = trainerId ?? trainers[0]?.id;
    const {data, isLoading, isError, refetch} = useQuery({
        queryKey: ['owner', 'center-trainers', 'satisfaction-responses', selectedId],
        queryFn: () => ownerCenterTrainersApi.satisfactionResponses(selectedId, {skipAlert: true, skipErrorPage: true}).then(res => res.data.data),
        enabled: isOpen && selectedId !== undefined,
        staleTime: 0,
        // 앞 트레이너의 의견을 새 이름 아래 보이지 않는다
        placeholderData: undefined,
    });
    const rows = data?.filter(filters.find(filter => filter.key === filterKey).match);

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={onClose}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName="flex max-h-[calc(100dvh-48px)] max-w-[560px] flex-col rounded-[var(--prot-shared-cornerradius-18,18px)] bg-[var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-background-main)]"
        >
            <h2 id={titleId} className={`px-[24px] pt-[24px] ${dialogTitleClassName}`}>대표 전용 의견함</h2>

            <div className={`min-h-0 overflow-y-auto px-[24px] pt-[8px] pb-[24px] ${bodySmallClassName} ${primaryTextClassName}`}>
                <p className={secondaryTextClassName}>{`${center?.name ?? '지금 센터'}에서 진행한 수업의 의견만 볼 수 있습니다.`}</p>

                <label className="mt-[14px] block font-bold">트레이너
                    <span className="relative mt-[6px] block">
                        <select value={selectedId ?? ''} onChange={event => setTrainerId(Number(event.target.value))} className={`h-[44px] w-full cursor-pointer appearance-none rounded-[12px] border bg-transparent pr-[56px] pl-[12px] ${borderColorClassName}`}>
                            {trainers.map(trainer => <option key={trainer.id} value={trainer.id}>{trainer.name}</option>)}
                        </select>
                        <span aria-hidden="true" className={`pointer-events-none absolute top-1/2 right-[14px] -translate-y-1/2 font-normal ${secondaryTextClassName}`}>변경</span>
                    </span>
                </label>

                <div role="radiogroup" aria-label="조회 범위" className="mt-[12px] grid grid-cols-3 gap-[8px]">
                    {filters.map(filter => (
                        <button key={filter.key} type="button" role="radio" aria-checked={filter.key === filterKey} onClick={() => setFilterKey(filter.key)} className={`${chipClassName} ${filter.key === filterKey ? 'border-transparent bg-[var(--prot-color-brand-primary)] text-white' : borderColorClassName}`}>
                            {data ? `${filter.label} ${data.filter(filter.match).length}` : filter.label}
                        </button>
                    ))}
                </div>

                {isLoading && <Skeleton className="mt-[14px] h-[180px] rounded-[12px]"/>}
                {isError && (
                    <div role="alert" className="mt-[20px] text-center">
                        <p className="font-bold">의견을 불러오지 못했습니다</p>
                        <p className={secondaryTextClassName}>연결을 확인한 후 다시 시도해 주세요.</p>
                    </div>
                )}
                {rows?.length === 0 && <p className="mt-[16px]">응답이 없습니다</p>}
                <ul className="mt-[14px] flex flex-col gap-[10px]">
                    {rows?.map(row => (
                        <li key={row.id} className={`rounded-[12px] border p-[14px] ${borderColorClassName}`}>
                            <p className={`flex justify-between gap-[8px] ${captionClassName} ${secondaryTextClassName}`}>
                                <span>{`${Number(row.scheduled_started_at.slice(5, 7))}월 ${Number(row.scheduled_started_at.slice(8, 10))}일 / ${row.scheduled_started_at.slice(11, 16)}`}</span>
                                <span className="font-bold">{row.satisfaction === 'LIKE' ? '만족해요' : '아쉬워요'}</span>
                            </p>
                            <p className="mt-[4px] font-bold wrap-anywhere">{row.opinion || '등록된 의견이 없습니다.'}</p>
                        </li>
                    ))}
                </ul>
                <p className={`mt-[14px] ${captionClassName} ${secondaryTextClassName}`}>수업 당시 센터의 대표만 열람할 수 있습니다.</p>
                <div className="mt-[14px] flex gap-[8px]">
                    {isError && <button type="button" onClick={onClose} className={`h-[44px] flex-1 cursor-pointer rounded-[100px] border font-semibold ${borderColorClassName}`}>닫기</button>}
                    <button type="button" onClick={isError ? () => refetch() : onClose} className="h-[44px] flex-1 cursor-pointer rounded-[100px] bg-[var(--prot-color-brand-primary)] font-semibold text-white dark:bg-[var(--prot-dark-brand-primary)]">{isError ? '다시 시도' : '확인'}</button>
                </div>
            </div>
        </CenterModal>
    );
}
