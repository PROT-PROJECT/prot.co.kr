'use client';

import {useEffect, useId, useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import CenterModal from "@/components/app/CenterModal";
import OwnerSelect from "@/components/owner/OwnerSelect";
import ownerCenterUsersApi from "@/lib/api/owner/ownerCenterUsersApi";
import ownerCenterTrainersApi from "@/lib/api/owner/ownerCenterTrainersApi";
import {invalidateOwnerCenterUsers} from "@/hooks/useOwnerCenterUserSummaryQuery";
import useOwnerPtProductsQuery from "@/hooks/useOwnerPtProductsQuery";
import {CenterTrainerStatus} from "@/enums/statuses";
import {FormatPaymentMethod, PaymentMethod} from "@/enums/types";
import {formatNullableContact, formatWon} from "@/lib/util/utils";
import {
    bodySmallClassName,
    dialogTitleClassName,
    modalCancelButtonClassName,
    modalDescriptionClassName,
    modalFieldLabelClassName,
    modalFooterClassName,
    modalInputClassName,
    modalPanelClassName,
    modalSaveButtonClassName,
    modalTitleBarClassName,
    primaryTextClassName,
    secondaryTextClassName,
} from "@/components/owner/ownerClassNames";

// 현장 결제 등록 모달 (Figma 현장 결제). PT 상품만 팔고 담당 트레이너는 상품의 트레이너다. POST /api/owner/center-users/{id}/pt-sales

const trainerListParams = {status: CenterTrainerStatus.ACTIVE, per_page: 100};
const methodOptions = [PaymentMethod.CASH, PaymentMethod.CARD, PaymentMethod.TRANSFER].map(method => ({value: method, label: FormatPaymentMethod[method]}));
const selectClassName = `${modalInputClassName} flex items-center justify-between px-[14px] text-left`;

function Field({id, label, value, options, onChange}) {
    return (
        <div className="min-w-0">
            <label htmlFor={id} className={modalFieldLabelClassName}>{label}</label>
            <OwnerSelect id={id} label={label} value={value} options={options} emptyOptionLabel={null} onChange={onChange} className={selectClassName}>
                <span className="min-w-0 truncate">{options.find(option => option.value === value)?.label ?? ''}</span>
                <span className={`flex-none ${secondaryTextClassName}`}>선택</span>
            </OwnerSelect>
        </div>
    );
}

export default function PaymentRegisterModal({isOpen, onClose}) {
    const fieldId = useId();
    const titleId = `${fieldId}-title`;
    const queryClient = useQueryClient();
    const [word, setWord] = useState('');
    const [member, setMember] = useState(null);
    const [productId, setProductId] = useState('');
    const [sellerId, setSellerId] = useState('');
    const [method, setMethod] = useState('');

    useEffect(() => {
        if (!isOpen) return;
        setWord('');
        setMember(null);
        setProductId('');
        setSellerId('');
        setMethod('');
    }, [isOpen]);

    const searchParams = {word: word.trim(), per_page: 5};
    const membersQuery = useQuery({
        queryKey: ['owner', 'center-users', 'search', searchParams],
        queryFn: () => ownerCenterUsersApi.index(searchParams).then(response => response.data.data),
        enabled: isOpen && member === null && searchParams.word !== '',
    });
    const productsQuery = useOwnerPtProductsQuery({enabled: isOpen});
    const trainersQuery = useQuery({
        queryKey: ['owner', 'center-trainers', 'options', trainerListParams],
        queryFn: () => ownerCenterTrainersApi.index(trainerListParams).then(response => response.data.data),
        enabled: isOpen,
    });

    const trainerOptions = (trainersQuery.data ?? [])
        .filter(centerTrainer => centerTrainer.trainer.deleted_at === null)
        .map(centerTrainer => ({value: String(centerTrainer.trainer_id), label: centerTrainer.trainer.name}));
    const products = (productsQuery.data ?? [])
        .filter(product => product.price > 0 && trainerOptions.some(option => option.value === String(product.trainer_id)));
    const productOptions = products.map(product => ({value: String(product.id), label: `${product.name} (${product.trainer.name})`}));
    const product = products.find(item => String(item.id) === productId);

    const saveMutation = useMutation({
        mutationFn: () => ownerCenterUsersApi.sellPt(member.id, {pt_product_id: Number(productId), seller_trainer_id: Number(sellerId), method}),
        onSuccess: async () => {
            await Promise.all([
                invalidateOwnerCenterUsers(queryClient),
                queryClient.invalidateQueries({queryKey: ['owner', 'payments']}),
                queryClient.invalidateQueries({queryKey: ['owner', 'dashboard']}),
            ]);
            onClose();
        },
    });
    const canSave = member !== null && product !== undefined && sellerId !== '' && method !== '' && !saveMutation.isPending;
    const closeModal = () => {
        if (!saveMutation.isPending) onClose();
    };

    return (
        <CenterModal isOpen={isOpen} onClose={closeModal} dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy={titleId} panelClassName={modalPanelClassName}>
            <div className={`min-h-[77.324px] pb-[16.903px] ${modalTitleBarClassName}`}>
                <h2 id={titleId} className={`truncate ${dialogTitleClassName}`}>현장 결제 등록</h2>
                <p className={modalDescriptionClassName}>PT 상품을 선택해 이용권을 발급합니다.</p>
            </div>

            <div className="flex flex-col gap-[16px] pt-[19px] pr-[23.81px] pl-[24.02px]">
                <div>
                    <label htmlFor={`${fieldId}-member`} className={modalFieldLabelClassName}>회원</label>
                    <input
                        id={`${fieldId}-member`}
                        type="text"
                        autoComplete="off"
                        placeholder="이름 검색"
                        value={member === null ? word : member.name}
                        onChange={event => {
                            setMember(null);
                            setWord(event.target.value);
                        }}
                        className={`${modalInputClassName} px-[14px]`}
                    />
                    {member === null && membersQuery.data !== undefined && (
                        <ul className="mt-[4px] max-h-[150px] overflow-y-auto">
                            {membersQuery.data.length === 0 && <li className={`px-[14px] py-[6px] ${bodySmallClassName} ${secondaryTextClassName}`}>검색 결과가 없어요</li>}
                            {membersQuery.data.map(centerUser => (
                                <li key={centerUser.id}>
                                    <button type="button" onClick={() => setMember(centerUser)} className={`w-full cursor-pointer px-[14px] py-[6px] text-left ${bodySmallClassName} ${primaryTextClassName}`}>
                                        {centerUser.name} <span className={secondaryTextClassName}>{formatNullableContact(centerUser.contact)}</span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
                <Field id={`${fieldId}-product`} label="PT 상품" value={productId} options={productOptions} onChange={setProductId}/>
                <div className="grid grid-cols-2 gap-[11px]">
                    <Field id={`${fieldId}-seller`} label="판매 담당자" value={sellerId} options={trainerOptions} onChange={setSellerId}/>
                    <Field id={`${fieldId}-method`} label="결제 방식" value={method} options={methodOptions} onChange={setMethod}/>
                </div>
                {product !== undefined && (
                    <div className={`flex items-center justify-between gap-[12px] ${bodySmallClassName} ${primaryTextClassName}`}>
                        <span>{product.lesson_count}회 × {formatWon(Math.round(product.price / product.lesson_count))}</span>
                        <strong className={dialogTitleClassName}>{formatWon(product.price)}</strong>
                    </div>
                )}
            </div>

            <div className={modalFooterClassName}>
                <button type="button" onClick={closeModal} disabled={saveMutation.isPending} className={`${modalCancelButtonClassName} disabled:cursor-default`}>취소</button>
                <button type="button" onClick={() => saveMutation.mutate()} disabled={!canSave} className={modalSaveButtonClassName}>결제 등록</button>
            </div>
        </CenterModal>
    );
}
