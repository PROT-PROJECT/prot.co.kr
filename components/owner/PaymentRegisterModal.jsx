'use client';

import {useEffect, useRef, useId, useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import CenterModal from "@/components/app/CenterModal";
import OwnerSelect from "@/components/owner/OwnerSelect";
import ownerCenterUsersApi from "@/lib/api/owner/ownerCenterUsersApi";
import ownerCenterTrainersApi from "@/lib/api/owner/ownerCenterTrainersApi";
import ownerPaymentsApi from "@/lib/api/owner/ownerPaymentsApi";
import contractsApi from "@/lib/api/contractsApi";
import {OwnerContractModal, ownerContractsQueryKey, useOwnerContractsQuery} from "@/components/owner/OwnerContracts";
import {invalidateOwnerCenterUsers} from "@/hooks/useOwnerCenterUserSummaryQuery";
import useOwnerPtProductsQuery from "@/hooks/useOwnerPtProductsQuery";
import {CenterTrainerStatus} from "@/enums/statuses";
import {FormatPaymentMethod, PaymentMethod} from "@/enums/types";
import {showConfirm} from "@/lib/util/dialog";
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
import {PT_ENTRY_NOTICE, formatPtPeriod} from "@/lib/util/ptPeriod";

// 현장 결제 등록. Figma 25 / 현장 결제와 전자계약 (2186-41865)의 회원 검색 → 새 이용권 판매 → 완료 순서다. POST /api/owner/center-users/{id}/pt-sales
// '기존 이용권에 결제 기록'은 회원의 지금 PT 이용권에 결제가 없을 때만 고를 수 있다. POST /api/owner/payments (판매·발급은 하지 않는다)
// 서버에 없는 것은 시안 자리에 비활성으로 두고 값은 '-' 다: 이용 시작일·만료일 고르기. 전자계약을 연결한 상품은 완료 단계에서 서명을 받는다
// 회원권 판매는 이 창이 쓰는 API 에 없어 비활성이다. 시안의 '서명을 마치면 이용할 수 있어요' 안내는 사실이 아니라 두지 않는다

const trainerListParams = {status: CenterTrainerStatus.ACTIVE, per_page: 100};
const methodOptions = [PaymentMethod.CASH, PaymentMethod.CARD, PaymentMethod.TRANSFER].map(method => ({value: method, label: FormatPaymentMethod[method]}));
const selectClassName = `${modalInputClassName} flex items-center justify-between px-[14px] text-left`;
const sectionClassName = 'rounded-[18px] bg-[rgba(15,23,42,0.03)] px-[20px] py-[14px] dark:bg-[rgba(255,255,255,0.04)]';
const choiceClassName = `h-[44px] rounded-[14px] border font-bold break-keep ${bodySmallClassName}`;

// 둘 중 지금 되는 쪽만 골라진 채로 둔다. choices: [글자, 되는지]
function OnlyChoice({label, choices}) {
    return (
        <div role="group" aria-label={label}>
            <span className={modalFieldLabelClassName}>{label}</span>
            <div className="mt-[4px] grid grid-cols-2 gap-[8px]">
                {choices.map(([text, isAvailable]) => (
                    <button key={text} type="button" aria-pressed={isAvailable} disabled={!isAvailable} className={`${choiceClassName} ${isAvailable ? 'border-transparent bg-[var(--prot-color-brand-primary)] text-white' : `border-[var(--prot-color-supporting-0f172a-alpha-13)] opacity-40 dark:border-[var(--prot-dark-border-control)] ${primaryTextClassName}`}`}>{text}</button>
                ))}
            </div>
        </div>
    );
}

function Field({id, label, value, options, onChange, actionLabel = '선택'}) {
    return (
        <div className="min-w-0">
            <label htmlFor={id} className={modalFieldLabelClassName}>{label}</label>
            <OwnerSelect id={id} label={label} value={value} options={options} emptyOptionLabel={null} onChange={onChange} className={selectClassName}>
                <span className="min-w-0 truncate">{options.find(option => option.value === value)?.label ?? ''}</span>
                <span className={`flex-none ${secondaryTextClassName}`}>{actionLabel}</span>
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
    const [isRecord, setIsRecord] = useState(false);
    const [contractId, setContractId] = useState(null);
    const unpaidTicket = member?.pt_ticket && member.pt_ticket.payment === null && member.pt_ticket.price > 0 ? member.pt_ticket : null;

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
        mutationFn: ({memberId, values}) => (memberId === null ? ownerPaymentsApi.record(values) : ownerCenterUsersApi.sellPt(memberId, values)),
        onSuccess: () => Promise.all([
            invalidateOwnerCenterUsers(queryClient),
            queryClient.invalidateQueries({queryKey: ['owner', 'payments']}),
            queryClient.invalidateQueries({queryKey: ['owner', 'dashboard']}),
            queryClient.invalidateQueries({queryKey: ownerContractsQueryKey}),
        ]),
    });
    const sold = saveMutation.isSuccess ? saveMutation.data.data.data : null;
    const resetSale = saveMutation.reset;
    // 방금 판 이용권의 계약서 (상품에 전자계약을 연결한 경우에만 있다)
    const contractSettingQuery = useQuery({
        queryKey: ['owner', 'product-contracts', `PT:${productId}`],
        queryFn: () => contractsApi.productShow('PT', productId).then(response => response.data.data),
        enabled: isOpen && productId !== '',
        placeholderData: undefined,
        retry: false,
        gcTime: 0,
    });
    const contractSetting = contractSettingQuery.data;
    const contractsQuery = useOwnerContractsQuery(member?.id, sold !== null);
    const contract = sold === null ? undefined : contractsQuery.data?.find(item => item.pt_ticket_id === sold.pt_ticket_id);

    useEffect(() => {
        if (!isOpen) return;
        setWord('');
        setMember(null);
        setIsSaleStep(false);
        setProductId('');
        setSellerId('');
        setMethod('');
        setIsRecord(false);
        setContractId(null);
        resetSale();
    }, [isOpen, resetSale]);

    const isRecordStep = isRecord && unpaidTicket !== null;
    const canSave = member !== null && (isRecordStep || (product !== undefined && sellerId !== '')) && method !== '' && !saveMutation.isPending;
    // 확인창의 답을 기다리는 동안 뒤 버튼(키보드)으로 확인창이 겹치거나 결제 창이 닫혀 두 번 등록되지 않게 막는다
    const isConfirmingRef = useRef(false);
    const closeModal = () => {
        if (!saveMutation.isPending && !isConfirmingRef.current) onClose();
    };

    const confirmSale = async () => {
        if (isConfirmingRef.current) return;
        isConfirmingRef.current = true;
        const request = isRecordStep
            ? {memberId: null, values: {pt_ticket_id: unpaidTicket.id, method}}
            : {memberId: member.id, values: {pt_product_id: Number(productId), seller_trainer_id: Number(sellerId), method}};
        const item = isRecordStep ? unpaidTicket : product;
        const isConfirmed = await showConfirm({
            title: '이 내역으로 결제를 등록할까요?',
            description: `${member.name} 회원 · ${item.name} · ${formatWon(item.price)} · ${FormatPaymentMethod[method]}`,
            confirmLabel: '결제 등록',
        });
        isConfirmingRef.current = false;

        if (isConfirmed) saveMutation.mutate(request);
    };

    const memberLabel = member === null ? '' : `${member.name} · ${formatNullableContact(member.contact)}`;
    const title = sold !== null ? '결제가 완료됐습니다' : isSaleStep ? (isRecordStep ? '기존 이용권에 결제 기록' : '새 이용권 판매') : '현장 결제 등록';
    const description = sold !== null ? `${member?.name} 회원의 ${sold.product_name} ${isRecordStep ? '결제를 기록했습니다.' : '이용권을 발급했습니다.'}`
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
                        ['계약 상태', contract === undefined ? '-' : contract.signed_at === null ? '서명 대기' : '서명 완료'],
                        ['이용 상태', contract?.is_required && contract.signed_at === null ? '서명 후 이용' : '-'],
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
                            <button id={`${fieldId}-member`} type="button" onClick={() => { setMember(null); setIsRecord(false); }} className={`${selectClassName} cursor-pointer gap-[8px]`}>
                                <span className="min-w-0 truncate">{memberLabel}</span>
                                <span className={`flex-none ${secondaryTextClassName}`}>다시 검색</span>
                            </button>
                        )}
                        {member === null && searchParams.word !== '' && membersQuery.data !== undefined && (
                            <ul className={`mt-[4px] max-h-[150px] overflow-y-auto ${membersQuery.isPlaceholderData ? 'opacity-40' : ''}`}>
                                {membersQuery.data.length === 0 && <li className={`px-[14px] py-[6px] ${bodySmallClassName} ${secondaryTextClassName}`}>{membersQuery.isPlaceholderData ? '검색 중' : '검색 결과가 없어요'}</li>}
                                {membersQuery.data.map(centerUser => (
                                    <li key={centerUser.id}>
                                        <button type="button" disabled={membersQuery.isPlaceholderData} onClick={() => setMember(centerUser)} className={`w-full cursor-pointer disabled:cursor-default px-[14px] py-[6px] text-left ${bodySmallClassName} ${primaryTextClassName}`}>
                                            {centerUser.name} <span className={secondaryTextClassName}>{formatNullableContact(centerUser.contact)}</span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                )}

                {sold === null && !isSaleStep && member !== null && (unpaidTicket === null
                    ? <OnlyChoice label="등록 유형" choices={[['기존 이용권에 결제 기록', false], ['새 이용권 판매', true]]}/>
                    : (
                        <div role="group" aria-label="등록 유형">
                            <span className={modalFieldLabelClassName}>등록 유형</span>
                            <div className="mt-[4px] grid grid-cols-2 gap-[8px]">
                                {[['기존 이용권에 결제 기록', true], ['새 이용권 판매', false]].map(([text, value]) => (
                                    <button key={text} type="button" aria-pressed={isRecord === value} onClick={() => setIsRecord(value)} className={`${choiceClassName} cursor-pointer ${isRecord === value ? 'border-transparent bg-[var(--prot-color-brand-primary)] text-white' : `border-[var(--prot-color-supporting-0f172a-alpha-13)] dark:border-[var(--prot-dark-border-control)] ${primaryTextClassName}`}`}>{text}</button>
                                ))}
                            </div>
                        </div>
                    ))}

                {sold === null && isSaleStep && isRecordStep && (
                    <>
                        <Card title="결제를 기록할 이용권" rows={[
                            ['상품', unpaidTicket.name],
                            ['결제 금액', formatWon(unpaidTicket.price), true],
                            ['수업', `${unpaidTicket.lesson_count}회`],
                            ['담당 트레이너', unpaidTicket.trainer?.name ?? '-'],
                        ]}/>
                        <Field id={`${fieldId}-method`} label="결제 방식" value={method} options={methodOptions} onChange={setMethod}/>
                    </>
                )}

                {sold === null && isSaleStep && !isRecordStep && (
                    <>
                        <OnlyChoice label="이용권 종류" choices={[['회원권', false], ['PT', true]]}/>
                        <Field id={`${fieldId}-product`} label="상품" value={productId} options={productOptions} onChange={setProductId} actionLabel="상품 선택"/>
                        <div className="grid grid-cols-2 gap-[11px]">
                            {[['이용 시작일', '등록일'], ['만료일', !product ? '-' : product.valid_days === 0 ? '기간 없음' : `등록일부터 ${formatPtPeriod(product)}`]].map(([label, value]) => (
                                <div key={label} className="min-w-0">
                                    <span className={modalFieldLabelClassName}>{label}</span>
                                    <button type="button" disabled aria-label={`${label} 변경`} className={`${selectClassName} opacity-60`}>
                                        <span>{product === undefined ? '-' : value}</span>
                                        <span className={secondaryTextClassName}>변경</span>
                                    </button>
                                </div>
                            ))}
                        </div>
                        <div className="grid grid-cols-2 gap-[11px]">
                            <Field id={`${fieldId}-method`} label="결제 방식" value={method} options={methodOptions} onChange={setMethod}/>
                            <Field id={`${fieldId}-seller`} label="판매 담당자" value={sellerId} options={trainerOptions} onChange={setSellerId}/>
                        </div>
                        {product !== undefined && (
                            <Card title="판매 정보" rows={[
                                ['판매 금액', formatWon(product.price), true],
                                ['수업', `${product.lesson_count}회 × ${formatWon(Math.round(product.price / product.lesson_count))}`],
                                ['담당 트레이너', product.trainer.name],
                                ['동시 휴회', product.valid_days === 0 ? '남은 횟수 유지' : '회원권과 함께 멈춤'],
                                ['현장 전자계약', contractSetting === undefined ? '-' : !contractSetting.current?.is_used ? '사용 안 함' : contractSetting.current.is_required ? '서명 후 이용' : '서명 선택'],
                            ]}/>
                        )}
                        <p className={`break-keep ${bodySmallClassName} ${secondaryTextClassName}`}>{PT_ENTRY_NOTICE}</p>
                    </>
                )}
            </div>

            <div className={modalFooterClassName}>
                {sold !== null && (
                    <>
                        <button type="button" onClick={onClose} className={`${modalCancelButtonClassName} !w-auto px-[18px]`}>내역 보기</button>
                        <button type="button" aria-haspopup="dialog" disabled={contract === undefined} onClick={() => setContractId(contract.id)} className={`${modalSaveButtonClassName} disabled:cursor-default disabled:opacity-40`}>서명 요청</button>
                    </>
                )}
                {sold === null && !isSaleStep && (
                    <>
                        <button type="button" onClick={onClose} className={modalCancelButtonClassName}>취소</button>
                        <button type="button" onClick={() => setIsSaleStep(true)} disabled={member === null} className={modalSaveButtonClassName}>다음</button>
                    </>
                )}
                {sold === null && isSaleStep && (
                    <>
                        <button type="button" onClick={() => { if (!isConfirmingRef.current) setIsSaleStep(false); }} disabled={saveMutation.isPending} className={`${modalCancelButtonClassName} disabled:cursor-default`}>이전</button>
                        <button type="button" onClick={confirmSale} disabled={!canSave} className={modalSaveButtonClassName}>{isRecordStep ? '결제 내역 확인' : '판매 내역 확인'}</button>
                    </>
                )}
            </div>
            <OwnerContractModal contractId={contractId} onClose={() => setContractId(null)}/>
        </CenterModal>
    );
}
