'use client';

import {useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import CenterModal from "@/components/app/CenterModal";
import OwnerSelect from "@/components/owner/OwnerSelect";
import ContractBody from "@/components/contract/ContractBody";
import useOwnerMembershipProductsQuery from "@/hooks/useOwnerMembershipProductsQuery";
import useOwnerPtProductsQuery from "@/hooks/useOwnerPtProductsQuery";
import contractsApi from "@/lib/api/contractsApi";
import {showAlert} from "@/lib/util/dialog";
import {MAX_CONTRACT_PAGES, toContractPages} from "@/lib/util/contractPages";
import {
    bodySmallClassName, dialogTitleClassName, modalCancelButtonClassName, modalFieldLabelClassName, modalFooterClassName, modalInputClassName,
    modalPanelClassName, modalSaveButtonClassName, modalTitleBarClassName, primaryTextClassName, secondaryTextClassName,
} from "@/components/owner/ownerClassNames";

// 상품별 전자계약. Figma 25 '상품 설정 / 전자계약 양식 연결'. PDF 입력 위치 지정은 만들지 않았다 (계약 당사자, 상품, 금액은 계약서 위에 따로 보여 준다)
const titleId = 'owner-product-contract-title';
const choiceClassName = `h-[44px] cursor-pointer rounded-[14px] border font-bold break-keep ${bodySmallClassName}`;
const selectClassName = `${modalInputClassName} flex items-center justify-between px-[14px] text-left`;

function Choice({label, value, options, onChange}) {
    return (
        <div role="group" aria-label={label}>
            <span className={modalFieldLabelClassName}>{label}</span>
            <div className="mt-[4px] grid grid-flow-col auto-cols-fr gap-[8px]">
                {options.map(([key, text]) => (
                    <button key={key} type="button" aria-pressed={value === key} onClick={() => onChange(key)} className={`${choiceClassName} ${value === key ? 'border-transparent bg-[var(--prot-color-brand-primary)] text-white' : `border-[var(--prot-color-supporting-0f172a-alpha-13)] dark:border-[var(--prot-dark-border-control)] ${primaryTextClassName}`}`}>{text}</button>
                ))}
            </div>
        </div>
    );
}

// 상품의 지금 조건으로 시작하는 입력칸. 상품을 바꾸면 key 로 새로 만든다
function ContractForm({type, productId, data, onClose}) {
    const queryClient = useQueryClient();
    const {current, templates} = data;
    const [form, setForm] = useState(() => (current === null || !current.is_used ? 'NONE' : current.template_id === null ? 'CUSTOM' : 'STANDARD'));
    const [templateId, setTemplateId] = useState(() => String(current?.template_id ?? templates[0]?.id ?? ''));
    const [terms, setTerms] = useState(() => (Array.isArray(current?.terms) ? {} : current?.terms ?? {}));
    const [pages, setPages] = useState(current?.pages ?? []);
    const [isRequired, setIsRequired] = useState(current?.is_required ?? false);
    const [isPreview, setIsPreview] = useState(false);
    const [isReading, setIsReading] = useState(false);
    const template = templates.find(item => String(item.id) === templateId);
    const currentTemplate = templates.find(item => item.id === current?.template_id);

    const saveMutation = useMutation({
        mutationFn: async () => contractsApi.productStore({
            product_type: type,
            product_id: productId,
            is_used: form !== 'NONE',
            is_required: isRequired,
            ...(form === 'STANDARD' && {template_id: Number(templateId), terms}),
            // 쪽 그림은 파일로 보낸다. 글 칸으로 보내면 서버의 1MB 한도를 넘는다
            ...(form === 'CUSTOM' && {pages: await Promise.all(pages.map(page => fetch(page).then(response => response.blob())))}),
        }),
        onSuccess: async () => {
            await queryClient.invalidateQueries({queryKey: ['owner', 'product-contracts']});
            onClose();
        },
    });

    const upload = async event => {
        const file = event.target.files[0];
        event.target.value = '';
        if (!file) return;
        setIsReading(true);
        try {
            setPages(await toContractPages(file));
        } catch (error) {
            showAlert({title: error instanceof RangeError ? `${MAX_CONTRACT_PAGES}쪽까지 올릴 수 있어요.` : '파일을 읽지 못했어요. PDF 나 사진을 올려 주세요.'});
        }
        setIsReading(false);
    };

    const canSave = !saveMutation.isPending && !isReading && (form === 'NONE' || (form === 'STANDARD' ? template !== undefined : pages.length > 0));
    const preview = (template?.body ?? '').replace(/\{\{\s*([^{}]+?)\s*}}/g, (match, name) => ['금액', '기간', '판매자'].includes(name) ? '(판매할 때 채워져요)' : terms[name] || match);

    return (
        <>
            <div className="min-h-0 flex-1 overflow-y-auto px-[24px] py-[16px]">
                <div className="flex flex-col gap-[16px]">
                    <p className={`flex justify-between ${bodySmallClassName} ${secondaryTextClassName}`}>
                        <span>현재 양식</span>
                        <strong className={primaryTextClassName}>
                            {current === null || !current.is_used ? '사용 안 함' : current.template_id === null ? '헬스장 자체 계약서' : `${currentTemplate?.title ?? '표준 양식'} ${currentTemplate?.version ?? ''}`}
                        </strong>
                    </p>
                    <Choice label="계약서 양식" value={form} onChange={setForm} options={[['NONE', '사용 안 함'], ['STANDARD', '프로티 표준계약서'], ['CUSTOM', '헬스장 자체 PDF']]}/>

                    {form === 'STANDARD' && templates.length === 0 && <p className={`break-keep ${bodySmallClassName} ${secondaryTextClassName}`}>아직 등록된 표준 양식이 없어요. 프로티에 문의해 주세요.</p>}
                    {form === 'STANDARD' && template !== undefined && (
                        <>
                            {templates.length > 1 && (
                                <div>
                                    <span className={modalFieldLabelClassName}>양식 버전</span>
                                    <OwnerSelect id="contract-template" label="양식 버전" value={templateId} options={templates.map(item => ({value: String(item.id), label: `${item.title} ${item.version}`}))} emptyOptionLabel={null} onChange={setTemplateId} className={selectClassName}>
                                        <span className="truncate">{template.title} {template.version}</span>
                                    </OwnerSelect>
                                </div>
                            )}
                            {template.fields.map(field => (
                                <label key={field.name} className="block">
                                    <span className={`${modalFieldLabelClassName} !whitespace-normal`}>{field.name.replaceAll('_', ' ')}{field.is_required ? '' : ' (비우면 센터 정보)'}</span>
                                    <textarea rows={1} maxLength={2000} value={terms[field.name] ?? ''} onChange={event => setTerms(value => ({...value, [field.name]: event.target.value}))} className={`${modalInputClassName} mt-[4px] block !h-auto min-h-[44px] w-full px-[14px] py-[10px]`}/>
                                </label>
                            ))}
                            <button type="button" aria-expanded={isPreview} onClick={() => setIsPreview(value => !value)} className={`cursor-pointer self-start underline underline-offset-2 ${bodySmallClassName} ${primaryTextClassName}`}>{isPreview ? '미리보기 닫기' : '미리 보기'}</button>
                            {isPreview && <div className={`rounded-[14px] border border-current/15 p-[14px] ${bodySmallClassName} ${primaryTextClassName}`}><ContractBody body={preview}/></div>}
                        </>
                    )}

                    {form === 'CUSTOM' && (
                        <div>
                            <span className={modalFieldLabelClassName}>계약서 파일 {pages.length > 0 && `· ${pages.length}쪽`}</span>
                            <label className={`${selectClassName} mt-[4px] cursor-pointer`}>
                                <span>{isReading ? '읽는 중' : pages.length > 0 ? '다시 올리기' : 'PDF 업로드'}</span>
                                <input type="file" accept="application/pdf,image/jpeg,image/png" onChange={upload} className="sr-only"/>
                            </label>
                            <div className="mt-[8px] grid grid-cols-3 gap-[8px]">
                                {pages.map((page, index) => <img key={index} src={page} alt={`${index + 1}쪽`} className="w-full border border-current/15 bg-white"/>)}
                            </div>
                        </div>
                    )}

                    {form !== 'NONE' && (
                        <>
                            <Choice label="현장 서명" value={isRequired} onChange={setIsRequired} options={[[true, '필수'], [false, '선택']]}/>
                            <p className={`break-keep ${bodySmallClassName} ${secondaryTextClassName}`}>필수 상품은 서명을 마치면 이용할 수 있어요.</p>
                        </>
                    )}
                    <div className="rounded-[14px] bg-[rgba(15,23,42,0.03)] p-[14px] dark:bg-[rgba(255,255,255,0.04)]">
                        <p className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>기존 계약서는 유지됩니다</p>
                        <p className={`break-keep ${bodySmallClassName} ${secondaryTextClassName}`}>바꾼 조건은 저장한 뒤 새로 판매하는 이용권부터 적용돼요. 이미 가진 이용권은 막히지 않아요.</p>
                    </div>
                </div>
            </div>
            <div className={modalFooterClassName}>
                <button type="button" onClick={onClose} className={modalCancelButtonClassName}>취소</button>
                <button type="button" onClick={() => saveMutation.mutate()} disabled={!canSave} className={modalSaveButtonClassName}>상품에 연결하기</button>
            </div>
        </>
    );
}

export default function SettingsContractModal({isOpen, onClose}) {
    const [selected, setSelected] = useState('');
    const memberships = useOwnerMembershipProductsQuery({enabled: isOpen});
    const ptProducts = useOwnerPtProductsQuery({enabled: isOpen});
    const options = [
        ...(memberships.data ?? []).map(product => ({value: `MEMBERSHIP:${product.id}`, label: `회원권 · ${product.name}`})),
        ...(ptProducts.data ?? []).map(product => ({value: `PT:${product.id}`, label: `PT · ${product.name} (${product.trainer.name})`})),
    ];
    const [type, productId] = selected.split(':');
    const {data, isError} = useQuery({
        queryKey: ['owner', 'product-contracts', selected],
        queryFn: () => contractsApi.productShow(type, productId).then(response => response.data.data),
        enabled: isOpen && selected !== '',
        // 앞 상품의 응답을 잠깐이라도 보여 주면 그 조건으로 입력칸이 만들어져 새 상품에 저장된다
        placeholderData: undefined,
        retry: false,
        gcTime: 0,
    });
    const close = () => {
        setSelected('');
        onClose();
    };

    return (
        <CenterModal isOpen={isOpen} onClose={close} dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy={titleId} panelClassName={`${modalPanelClassName} !max-w-[560px] flex max-h-[88vh] flex-col`}>
            <div className={`py-[16px] ${modalTitleBarClassName}`}>
                <h2 id={titleId} className={dialogTitleClassName}>상품별 전자계약</h2>
            </div>
            <div className="px-[24px] pt-[14px]">
                <span className={modalFieldLabelClassName}>상품</span>
                <OwnerSelect id="contract-product" label="상품" value={selected} options={options} emptyOptionLabel={null} onChange={setSelected} className={`${selectClassName} mt-[4px]`}>
                    <span className="min-w-0 truncate">{options.find(option => option.value === selected)?.label ?? '상품 선택'}</span>
                </OwnerSelect>
            </div>
            {selected !== '' && data !== undefined
                ? <ContractForm key={selected} type={type} productId={Number(productId)} data={data} onClose={close}/>
                : (
                    <>
                        {isError && <p className={`px-[24px] py-[12px] ${bodySmallClassName} ${secondaryTextClassName}`}>전자계약 설정을 불러오지 못했어요.</p>}
                        <div className={modalFooterClassName}>
                            <button type="button" onClick={close} className={modalCancelButtonClassName}>닫기</button>
                        </div>
                    </>
                )}
        </CenterModal>
    );
}
