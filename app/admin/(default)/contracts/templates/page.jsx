'use client';

import {useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {AdminCard, bodySmallClassName, caseInputClassName, caseLabelClassName, casePrimaryButtonClassName, caseTextareaClassName} from "@/components/admin/AdminCaseParts";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import ContractBody from "@/components/contract/ContractBody";
import {primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import contractsApi from "@/lib/api/contractsApi";

const types = {MEMBERSHIP: '회원권', PT: 'PT'};
const empty = {type: 'MEMBERSHIP', version: '', title: '', body: ''};

// 회원 계약서 표준 양식 등록. 시안이 없어 예비 시안이다
// 법률 문구는 저장소에 두지 않고 검토를 마친 본문을 여기에 붙여 넣는다. 고치지 않고 새 버전을 올린다
export default function Page() {
    const queryClient = useQueryClient();
    const [form, setForm] = useState(empty);
    const [openedId, setOpenedId] = useState(null);
    const {data: templates = []} = useQuery({queryKey: ['admin', 'contract-templates'], queryFn: () => contractsApi.templates().then(response => response.data.data), retry: false});
    const saveMutation = useMutation({
        mutationFn: () => contractsApi.templateStore(form),
        onSuccess: () => {
            setForm(empty);
            queryClient.invalidateQueries({queryKey: ['admin', 'contract-templates']});
        },
    });
    const change = key => event => setForm(value => ({...value, [key]: event.target.value}));
    const isIncomplete = [form.version, form.title, form.body].some(value => value.trim() === '');

    return (
        <>
            <AdminPageHeader title="회원 계약서 표준 양식" description="헬스장이 상품에 연결하는 양식이에요. 등록한 버전은 고칠 수 없어요."/>
            <AdminCard title="새 버전 등록" description="채울 칸은 {{회원명}} 처럼 두 겹 중괄호로 적어요. {{회원명}}, {{상품명}}, {{금액}}, {{기간}}, {{판매자}} 칸은 자동으로 채워요. {{금액}}은 숫자만 들어가니 {{금액}}원 으로 적어요. 자동 칸이 아닌 이름은 헬스장 대표가 적어요.">
                <label className={`mt-[16px] ${caseLabelClassName}`}>종류
                    <select value={form.type} onChange={change('type')} className={caseInputClassName}>
                        {Object.entries(types).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                </label>
                <label className={`mt-[12px] ${caseLabelClassName}`}>버전<input value={form.version} maxLength={20} onChange={change('version')} className={caseInputClassName}/></label>
                <label className={`mt-[12px] ${caseLabelClassName}`}>양식 이름<input value={form.title} maxLength={100} onChange={change('title')} className={caseInputClassName}/></label>
                <label className={`mt-[12px] ${caseLabelClassName}`}>본문<textarea value={form.body} onChange={change('body')} className={`${caseTextareaClassName} !h-[320px]`}/></label>
                <button type="button" onClick={() => saveMutation.mutate()} disabled={isIncomplete || saveMutation.isPending} className={`mt-[16px] ${casePrimaryButtonClassName}`}>등록</button>
            </AdminCard>
            <AdminCard title="등록한 양식" description={templates.length === 0 ? '아직 없어요.' : '이름을 누르면 본문을 봐요.'}>
                {templates.map(template => (
                    <div key={template.id}>
                        <button type="button" aria-expanded={openedId === template.id} onClick={() => setOpenedId(openedId === template.id ? null : template.id)} className={`flex w-full cursor-pointer justify-between gap-[12px] py-[6px] text-left ${bodySmallClassName} ${primaryTextClassName}`}>
                            <span>{types[template.type]} · {template.title} {template.version}</span>
                            <span className={secondaryTextClassName}>{template.created_at}</span>
                        </button>
                        {openedId === template.id && <div className={`${bodySmallClassName} ${primaryTextClassName}`}><ContractBody body={template.body}/></div>}
                    </div>
                ))}
            </AdminCard>
        </>
    );
}
