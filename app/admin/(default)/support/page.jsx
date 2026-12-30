'use client';

import {useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {AdminCard, AdminNote, bodySmallClassName, caseCancelButtonClassName, caseCheckboxClassName, caseLabelClassName, casePrimaryButtonClassName, caseSelectClassName} from "@/components/admin/AdminCaseParts";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import {primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import axiosInstance from "@/lib/util/axiosInstance";
import {PROT_EMAIL, PROT_PHONE} from "@/lib/util/constants";

// 본사 고객센터 채널 설정 (Figma 본사 '공식 문의 채널 관리'). GET, PUT /api/admin/support-channels 는 Spring 에만 있다
// 대표 웹에는 아직 고객센터 화면이 없어 저장한 설정은 여기 미리보기에서만 보인다
const url = '/api/admin/support-channels';

const DEPARTMENTS = {CENTER_SUPPORT: '센터 운영지원팀'};

const EMPTY_FORM = {inquiry_enabled: 0, phone_enabled: 0, email_enabled: 0, department: 'CENTER_SUPPORT'};

function Channel({label, name, form, disabled, onChange}) {
    return (
        <label className={`flex items-center gap-[10px] ${bodySmallClassName} ${form[name] === 1 ? `font-bold ${primaryTextClassName}` : `font-medium ${secondaryTextClassName}`}`}>
            <input type="checkbox" checked={form[name] === 1} disabled={disabled} onChange={event => onChange({[name]: event.target.checked ? 1 : 0})} className={`${caseCheckboxClassName} disabled:opacity-60`}/>{label}
        </label>
    );
}

export default function Page() {
    const queryClient = useQueryClient();
    const [draft, setDraft] = useState(null);
    const {data: saved, isError} = useQuery({
        queryKey: [url],
        queryFn: () => axiosInstance.get(url, {skipErrorPage: true, skipAlert: true}).then(response => response.data.data),
        retry: false,
    });
    const saveMutation = useMutation({
        mutationFn: body => axiosInstance.put(url, body),
        onSuccess: async () => {
            await queryClient.invalidateQueries({queryKey: [url]});
            setDraft(null);
        },
    });

    // 받기 전과 저장 API 가 없는 서버에서는 잠가 둔다
    const isDisabled = saved === undefined || saveMutation.isPending;
    const form = draft ?? saved ?? EMPTY_FORM;
    const update = values => setDraft({...form, ...values});
    const hasChannel = form.inquiry_enabled === 1 || form.phone_enabled === 1 || form.email_enabled === 1;

    return (
        <>
            <AdminPageHeader title="고객센터" description="공식 문의 경로와 담당 부서를 관리합니다."/>
            <div className="mt-[41px] grid grid-cols-2 gap-[20px]">
                <AdminCard title="공식 문의 채널" description="연결하지 않은 채널은 이용자에게 보이지 않아요." className="flex min-h-[700px] flex-col p-[24px]! pt-[22px]!">
                    {isError && <p role="alert" className={`mt-[12px] ${bodySmallClassName} ${secondaryTextClassName}`}>설정을 불러오지 못했어요.</p>}
                    <label className={`mt-[38px] block ${caseLabelClassName}`}>표시 대상
                        <select disabled className={`mt-[8px] font-normal ${caseSelectClassName}`}><option>대표 웹</option></select>
                    </label>
                    <div className="mt-[42px]"><Channel label="프로티 내 문의 등록" name="inquiry_enabled" form={form} disabled={isDisabled} onChange={update}/></div>
                    <label className={`mt-[37px] block ${caseLabelClassName}`}>담당 부서
                        <select value={form.department} disabled={isDisabled} onChange={event => update({department: event.target.value})} className={`mt-[8px] font-normal ${caseSelectClassName}`}>
                            {Object.entries(DEPARTMENTS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                        </select>
                    </label>
                    <div className="mt-[41px] flex flex-col gap-[40px]">
                        <Channel label="전화 상담" name="phone_enabled" form={form} disabled={isDisabled} onChange={update}/>
                        <Channel label="이메일 상담" name="email_enabled" form={form} disabled={isDisabled} onChange={update}/>
                    </div>
                    <div className="mt-auto mb-[11px] grid grid-cols-[170fr_323fr] gap-[16px] pt-[24px]">
                        <button type="button" disabled={draft === null} onClick={() => setDraft(null)} className={caseCancelButtonClassName}>취소</button>
                        <button type="button" disabled={isDisabled || (draft === null && saved !== null)} onClick={() => saveMutation.mutate(form)} className={casePrimaryButtonClassName}>변경 사항 저장</button>
                    </div>
                </AdminCard>

                <AdminCard title="대표 웹 미리보기" description="설정한 채널만 표시됩니다." className="min-h-[700px] p-[24px]! pt-[22px]!">
                    <p className={`mt-[59px] text-[24px] leading-[32px] font-bold ${primaryTextClassName}`}>무엇을 도와드릴까요?</p>
                    <AdminNote className="mt-[46px] min-h-[97px]">{hasChannel ? <>이용 중인 센터와 문의 유형을 선택해 주세요.<br/>답변은 대표 고객센터에서 확인할 수 있어요.</> : '연결한 문의 채널이 없어요.'}</AdminNote>
                    {form.inquiry_enabled === 1 && (
                        <>
                            <button type="button" disabled className={`mt-[46px] w-full ${casePrimaryButtonClassName}`}>문의 등록</button>
                            <button type="button" disabled className={`mt-[21px] w-full ${caseCancelButtonClassName} h-[40px]!`}>내 문의 내역</button>
                        </>
                    )}
                    {form.phone_enabled === 1 && <p className={`mt-[21px] ${bodySmallClassName} ${primaryTextClassName}`}>전화 상담 {PROT_PHONE}</p>}
                    {form.email_enabled === 1 && <p className={`mt-[12px] ${bodySmallClassName} ${primaryTextClassName}`}>이메일 상담 {PROT_EMAIL}</p>}
                    <p className={`mt-[32px] ${bodySmallClassName} ${secondaryTextClassName}`}>대표 웹의 고객센터 화면은 아직 없어 저장해도 대표에게는 보이지 않아요.</p>
                </AdminCard>
            </div>
        </>
    );
}
