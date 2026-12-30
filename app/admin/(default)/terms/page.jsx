'use client';

import {AdminCard, AdminCaseTable, AdminInfoRow, AdminNote, caseCancelButtonClassName, caseInputClassName, caseLabelClassName, casePrimaryButtonClassName, caseSelectClassName, caseTextareaClassName} from "@/components/admin/AdminCaseParts";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

// 약관 개정 배포와 버전 이력 (Figma 본사 '약관 배포와 동의 이력'). 서버에 약관 API 가 없어 화면만 있고 모두 잠겨 있다
const columns = [
    {key: 'version', label: '문서', width: '20%'},
    {key: 'effective', label: '시행일', width: '22%'},
    {key: 'state', label: '처리 상태', width: '35.5%'},
    {key: 'source', label: '원문', width: '22.5%'},
];

export default function Page() {
    return (
        <>
            <AdminPageHeader title="약관 관리" description="개정 버전은 기존 동의 이력과 구분해 보관합니다."/>
            <div className="mt-[41px] grid grid-cols-2 gap-[20px]">
                <AdminCard title="개정 약관 배포" description="고지와 재동의가 필요한 변경을 구분하세요." className="flex min-h-[700px] flex-col p-[24px]! pt-[22px]!">
                    <label className={`mt-[38px] block ${caseLabelClassName}`}>문서
                        <select disabled className={`mt-[8px] font-normal ${caseSelectClassName}`}><option>파트너 이용약관</option></select>
                    </label>
                    <div className="mt-[24px] grid grid-cols-2 gap-[13px]">
                        {['버전', '시행일'].map(label => (
                            <label key={label} className={`min-w-0 ${caseLabelClassName}`}>{label}
                                <input disabled readOnly value="-" className={`mt-[8px] font-normal ${caseInputClassName}`}/>
                            </label>
                        ))}
                    </div>
                    <div className="mt-[42px] grid grid-cols-2 gap-[13px]">
                        <button type="button" disabled className={`${caseCancelButtonClassName} h-[40px]!`}>단순 고지</button>
                        <button type="button" disabled className={`${caseCancelButtonClassName} h-[40px]!`}>재동의 필요</button>
                    </div>
                    <label className={`mt-[43px] block ${caseLabelClassName}`}>변경 사유
                        <textarea disabled className={`mt-[8px] ${caseTextareaClassName}`}/>
                    </label>
                    <div className="mt-auto mb-[11px] grid grid-cols-[170fr_323fr] gap-[16px] pt-[24px]">
                        <button type="button" disabled className={caseCancelButtonClassName}>취소</button>
                        <button type="button" disabled className={casePrimaryButtonClassName}>변경 전후 비교</button>
                    </div>
                </AdminCard>

                <AdminCard title="버전별 이력" description="동의 당시의 문서 원문을 확인할 수 있어요." className="min-h-[700px] p-[24px]! pt-[22px]!">
                    <div className="mt-[42px] min-h-[287px]">
                        <AdminCaseTable label="버전별 이력" columns={columns} rows={[]} isLoading={false} emptyText="보관한 버전이 없어요."/>
                    </div>
                    <AdminInfoRow label="기존 동의일">-</AdminInfoRow>
                    <AdminNote className="mt-[39px] min-h-[83px]">고지 확인은 동의로 집계하지 않아요.<br/>새 버전은 과거 동의 이력에 적용되지 않아요.</AdminNote>
                </AdminCard>
            </div>
        </>
    );
}
