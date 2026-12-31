'use client';

import {AdminCard, AdminCaseTable, AdminInfoRow, AdminNote, caseCancelButtonClassName, caseInputClassName, caseLabelClassName, casePrimaryButtonClassName, caseSelectClassName, caseTextareaClassName} from "@/components/admin/AdminCaseParts";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import {accentTextClassName} from "@/components/admin/AdminCaseParts";
import {REVIEWED_POLICY_EFFECTIVE_DATE} from "@/lib/util/constants";

// 약관 개정 배포와 버전 이력 (Figma 본사 '약관 배포와 동의 이력'). 서버에 약관 API 가 없어 배포는 잠겨 있고, 이력은 보기만 한다
// 원문은 지금 게시 중인 글만 있다. 예전 버전의 글은 화면에서 볼 수 없다. 지금 버전의 시행일은 게시 화면과 같은 상수를 쓴다
// 동의 기록에 버전이 남는 문서는 2027-01-06 앞에 2027-01-01 버전이 있었다 (ConsentRecord)
const current = [
    ['회원 이용약관', '/policy/terms', true],
    ['트레이너 이용약관', '/trainer/policy/terms', true],
    ['파트너 이용약관', '/owner/policy/terms', false],
    ['트레이너 프로필 제공', '/trainer/policy/profile-sharing', true],
    ['위치기반서비스', '/policy/location', true],
    ['마케팅 수신', '/policy/marketing', true],
];
const documents = [
    ...current.map(([name, href]) => ({id: href, name, href, effective: REVIEWED_POLICY_EFFECTIVE_DATE, state: '게시 중'})),
    ...current.filter(([, , isConsented]) => isConsented).map(([name, href]) => ({id: `${href}-previous`, name, href: null, effective: '2027년 1월 1일', state: '이전 버전'})),
];

const columns = [
    {key: 'version', label: '문서', width: '40%', render: row => row.name},
    {key: 'effective', label: '시행일', width: '26%', render: row => row.effective},
    {key: 'state', label: '처리 상태', width: '16%', render: row => row.state},
    {key: 'source', label: '원문', width: '18%', render: row => (row.href === null ? '-' : <a href={row.href} target="_blank" rel="noreferrer" className={`font-bold underline ${accentTextClassName}`}>원문 보기</a>)},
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

                <AdminCard title="버전별 이력" description="지금 게시 중인 문서의 원문을 확인할 수 있어요." className="min-h-[700px] p-[24px]! pt-[22px]!">
                    <div className="mt-[42px] min-h-[287px]">
                        <AdminCaseTable label="버전별 이력" columns={columns} rows={documents} isLoading={false} emptyText="보관한 버전이 없어요." rowClassName="h-[44px]"/>
                    </div>
                    <AdminInfoRow label="기존 동의일">-</AdminInfoRow>
                    <AdminNote className="mt-[39px] min-h-[83px]">고지 확인은 동의로 집계하지 않아요.<br/>새 버전은 과거 동의 이력에 적용되지 않아요.<br/>이전 버전의 원문은 여기서 볼 수 없어요.</AdminNote>
                </AdminCard>
            </div>
        </>
    );
}
