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
    brandTextClassName,
    dialogTitleClassName,
    modalCancelButtonClassName,
    modalDescriptionClassName,
    modalFieldLabelClassName,
    modalFooterClassName,
    modalInfoRowClassName,
    modalInputClassName,
    modalPanelClassName,
    modalSaveButtonClassName,
    modalTitleBarClassName,
    primaryTextClassName,
    secondaryTextClassName,
} from "@/components/owner/ownerClassNames";

// 현장 결제 등록. Figma 25 / 현장 결제와 전자계약 (2186-41865)의 회원 검색 → 새 이용권 판매 → 완료 순서다. POST /api/owner/center-users/{id}/pt-sales
// 시안에 있어도 서버에 없는 것은 그리지 않았다: 기존 이용권 수납(미수납), 회원권 판매, 이용 시작일·만료일 고르기, 동시 휴회, 전자계약·서명

const trainerListParams = {status: CenterTrainerStatus.ACTIVE, per_page: 100};
const methodOptions = [PaymentMethod.CASH, PaymentMethod.CARD, PaymentMethod.TRANSFER].map(method => ({value: method, label: FormatPaymentMethod[method]}));
const selectClassName = `${modalInputClassName} flex items-center justify-between px-[14px] text-left`;
const sectionClassName = 'rounded-[18px] bg-[rgba(15,23,42,0.03)] px-[20px] py-[14px] dark:bg-[rgba(255,255,255,0.04)]';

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

function Card({title, rows}) {
    return (
        <section aria-label={title} className={sectionClassName}>
            <h3 className={`break-keep font-extrabold ${bodySmallClassName} ${primaryTextClassName}`}>{title}</h3>
            <dl className="mt-[4px]">
                {rows.map(([label, value, isAccent]) => (
                    <div key={label} className={modalInfoRowClassName}>
                        <dt className={`flex-none ${secondaryTextClassName}`}>{label}</dt>
                        <dd className={`min-w-0 text-right font-bold break-keep ${isAccent ? brandTextClassName : primaryTextClassName}`}>{value}</dd>
                    </div>
                ))}
            </dl>
        </section>
    );
}

export default function PaymentRegisterModal({isOpen, onClose}) {
    const fieldId = useId();
    const titleId = `${fieldId}-title`;
    const queryClient = useQueryClient();
    const [word, setWord] = useState('');
    const [member, setMember] = useState(null);
    const [isSaleStep, setIsSaleStep] = useState(false);
    const [productId, setProductId] = useState('');
    const [sellerId, setSellerId] = useState('');
    const [method, setMethod] = useState('');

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
        onSuccess: () => Promise.all([
            invalidateOwnerCenterUsers(queryClient),
            queryClient.invalidateQueries({queryKey: ['owner', 'payments']}),
            queryClient.invalidateQueries({queryKey: ['owner', 'dashboard']}),
        ]),
    });
    const sold = saveMutation.isSuccess ? saveMutation.data.data.data : null;
    const resetSale = saveMutation.reset;

    useEffect(() => {
        if (!isOpen) return;
        setWord('');
        setMember(null);
        setIsSaleStep(false);
        setProductId('');
        setSellerId('');
        setMethod('');
        resetSale();
    }, [isOpen, resetSale]);

    const canSave = member !== null && product !== undefined && sellerId !== '' && method !== '' && !saveMutation.isPending;
    const closeModal = () => {
        if (!saveMutation.isPending) onClose();
    };

    const memberLabel = member === null ? '' : `${member.name} · ${formatNullableContact(member.contact)}`;
    const title = sold !== null ? '결제가 완료됐습니다' : isSaleStep ? '새 이용권 판매' : '현장 결제 등록';
    const description = sold !== null ? `${member?.name} 회원의 ${sold.product_name} 이용권을 발급했습니다.`
        : isSaleStep ? memberLabel
        : '외부 단말기에서 결제한 내역을 기록합니다. 카드 승인은 진행되지 않습니다.';

    return (
        <CenterModal isOpen={isOpen} onClose={closeModal} dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy={titleId} panelClassName={modalPanelClassName}>
            <div className={`min-h-[77.324px] pb-[16.903px] ${modalTitleBarClassName}`}>
                <h2 id={titleId} className={`truncate ${dialogTitleClassName}`}>{title}</h2>
                <p className={`break-keep ${modalDescriptionClassName}`}>{description}</p>
            </div>

            <div className="flex flex-col gap-[16px] pt-[19px] pr-[23.81px] pl-[24.02px]">
                {sold !== null && (
                    <Card title={sold.product_name} rows={[
                        ['결제 상태', '결제 완료'],
                        ['결제 금액', formatWon(sold.amount)],
                        ['결제 방식', FormatPaymentMethod[method]],
                    ]}/>
                )}

                {sold === null && !isSaleStep && (
                    <div>
                        {/* 고른 뒤에는 label 로 잇지 않는다 (글자를 눌러 선택이 풀리지 않게) */}
                        {member === null
                            ? <label htmlFor={`${fieldId}-member`} className={modalFieldLabelClassName}>회원 검색</label>
                            : <span className={modalFieldLabelClassName}>회원 검색</span>}
                        {member === null ? (
                            <input
                                id={`${fieldId}-member`}
                                type="text"
                                autoComplete="off"
                                placeholder="이름 검색"
                                value={word}
                                onChange={event => setWord(event.target.value)}
                                className={`${modalInputClassName} px-[14px]`}
                            />
                        ) : (
                            <button id={`${fieldId}-member`} type="button" onClick={() => setMember(null)} className={`${selectClassName} cursor-pointer gap-[8px]`}>
                                <span className="min-w-0 truncate">{memberLabel}</span>
                                <span className={`flex-none ${secondaryTextClassName}`}>다시 검색</span>
                            </button>
                        )}
                        {member === null && searchParams.word !== '' && membersQuery.data !== undefined && !membersQuery.isPlaceholderData && (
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
                )}

                {sold === null && isSaleStep && (
                    <>
                        <Field id={`${fieldId}-product`} label="PT 상품" value={productId} options={productOptions} onChange={setProductId}/>
                        <div className="grid grid-cols-2 gap-[11px]">
                            <Field id={`${fieldId}-method`} label="결제 방식" value={method} options={methodOptions} onChange={setMethod}/>
                            <Field id={`${fieldId}-seller`} label="판매 담당자" value={sellerId} options={trainerOptions} onChange={setSellerId}/>
                        </div>
                        {product !== undefined && (
                            <Card title="판매 정보" rows={[
                                ['판매 금액', formatWon(product.price), true],
                                ['수업', `${product.lesson_count}회 × ${formatWon(Math.round(product.price / product.lesson_count))}`],
                                ['담당 트레이너', product.trainer.name],
                            ]}/>
                        )}
                    </>
                )}
            </div>

            <div className={modalFooterClassName}>
                {sold !== null && <button type="button" onClick={onClose} className={modalSaveButtonClassName}>내역 보기</button>}
                {sold === null && !isSaleStep && (
                    <>
                        <button type="button" onClick={onClose} className={modalCancelButtonClassName}>취소</button>
                        <button type="button" onClick={() => setIsSaleStep(true)} disabled={member === null} className={modalSaveButtonClassName}>다음</button>
                    </>
                )}
                {sold === null && isSaleStep && (
                    <>
                        <button type="button" onClick={() => setIsSaleStep(false)} disabled={saveMutation.isPending} className={`${modalCancelButtonClassName} disabled:cursor-default`}>이전</button>
                        <button type="button" onClick={() => saveMutation.mutate()} disabled={!canSave} className={modalSaveButtonClassName}>결제 등록</button>
                    </>
                )}
            </div>
        </CenterModal>
    );
}
