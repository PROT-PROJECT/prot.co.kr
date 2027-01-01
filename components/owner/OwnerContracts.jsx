'use client';

import {useState} from "react";
import {createPortal} from "react-dom";
import {useQuery, useQueryClient} from "@tanstack/react-query";
import CenterModal from "@/components/app/CenterModal";
import {ownerModalLayerSelector} from "@/components/owner/OwnerModalLayer";
import ContractDocument from "@/components/contract/ContractDocument";
import contractsApi from "@/lib/api/contractsApi";
import {bodySmallClassName, dialogTitleClassName, modalCancelButtonClassName, modalPanelClassName, modalTitleBarClassName, primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";

export const ownerContractsQueryKey = ['owner', 'member-contracts'];

// 서버에 기능이 없거나 계약서가 없으면 빈 목록이다
export function useOwnerContractsQuery(centerUserId, enabled = true) {
    return useQuery({
        queryKey: [...ownerContractsQueryKey, centerUserId],
        queryFn: () => contractsApi.ownerIndex(centerUserId).then(response => response.data.data),
        enabled: enabled && centerUserId !== undefined,
        // 앞 회원의 목록을 보여 주지 않는다
        placeholderData: undefined,
        retry: false,
    });
}

// 계약서 보기와 센터 화면 서명. 시안(25 현장 결제와 전자계약)에 센터 태블릿 서명 화면이 없어 예비 시안이다
export function OwnerContractModal({contractId, onClose}) {
    const queryClient = useQueryClient();
    const {data} = useQuery({
        queryKey: [...ownerContractsQueryKey, 'detail', contractId],
        queryFn: () => contractsApi.ownerShow(contractId).then(response => response.data.data),
        enabled: contractId !== null,
        placeholderData: undefined,
        retry: false,
    });

    if (contractId === null) return null;

    // 회원 상세 패널 안에 그리면 패널 카드 아래에 깔린다. 대표 웹 모달 자리에 그린다
    return createPortal(
        <CenterModal isOpen onClose={onClose} dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy="owner-contract-title" panelClassName={`${modalPanelClassName} !max-w-[640px] flex max-h-[88vh] flex-col`}>
            <div className={`py-[16px] ${modalTitleBarClassName}`}>
                <h2 id="owner-contract-title" className={dialogTitleClassName}>계약서</h2>
            </div>
            <div className={`min-h-0 flex-1 overflow-y-auto px-[24px] py-[16px] ${primaryTextClassName}`}>
                {data && (
                    <ContractDocument key={data.id} contract={data} atCenter onSign={params => contractsApi.ownerSign(data.id, params)} onSigned={() => queryClient.invalidateQueries({queryKey: ownerContractsQueryKey})}/>
                )}
            </div>
            <div className="flex justify-end px-[24px] py-[12px]">
                <button type="button" onClick={onClose} className={modalCancelButtonClassName}>닫기</button>
            </div>
        </CenterModal>,
        document.querySelector(ownerModalLayerSelector),
    );
}

// 회원 상세의 계약서 목록
export default function OwnerContractList({centerUserId, cardClassName, titleClassName}) {
    const {data} = useOwnerContractsQuery(centerUserId);
    const [openedId, setOpenedId] = useState(null);

    if (!data?.length) return null;

    return (
        <section className={cardClassName}>
            <h3 className={titleClassName}>계약서</h3>
            <ul className="mt-[8px]">
                {data.map(contract => (
                    <li key={contract.id}>
                        <button type="button" aria-haspopup="dialog" onClick={() => setOpenedId(contract.id)} className={`flex w-full cursor-pointer items-center justify-between gap-[12px] py-[6px] text-left ${bodySmallClassName} ${primaryTextClassName}`}>
                            <span className="min-w-0 truncate">{contract.summary.product.name}</span>
                            <span className={`flex-none font-bold ${secondaryTextClassName}`}>{contract.signed_at === null ? '서명 대기' : '서명 완료'}</span>
                        </button>
                    </li>
                ))}
            </ul>
            <OwnerContractModal contractId={openedId} onClose={() => setOpenedId(null)}/>
        </section>
    );
}
