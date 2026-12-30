'use client';

import {AdminCard, AdminNote, bodySmallClassName, caseCancelButtonClassName, caseInputClassName, caseLabelClassName, casePrimaryButtonClassName} from "@/components/admin/AdminCaseParts";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import {primaryTextClassName} from "@/components/owner/ownerClassNames";

// 본사 고객센터 채널 설정 (Figma 본사 '공식 문의 채널 관리'). 서버에 저장할 API 가 없어 화면만 있고 모두 잠겨 있다
function Channel({label}) {
    return (
        <label className={`flex items-center gap-[10px] font-bold ${bodySmallClassName} ${primaryTextClassName}`}>
            <input type="checkbox" disabled className="size-[18px]"/>{label}
        </label>
    );
}

export default function Page() {
    return (
        <>
            <AdminPageHeader title="고객센터" description="공식 문의 경로와 담당 부서를 관리합니다."/>
            <div className="mt-[45px] grid grid-cols-2 gap-[20px]">
                <AdminCard title="공식 문의 채널" description="연결하지 않은 채널은 이용자에게 보이지 않아요." className="flex min-h-[697px] flex-col p-[28px]! pt-[22px]!">
                    <label className={`mt-[40px] block ${caseLabelClassName}`}>표시 대상
                        <select disabled className={`mt-[8px] font-normal ${caseInputClassName}`}><option>대표 웹</option></select>
                    </label>
                    <div className="mt-[42px]"><Channel label="프로티 내 문의 등록"/></div>
                    <label className={`mt-[37px] block ${caseLabelClassName}`}>담당 부서
                        <select disabled className={`mt-[8px] font-normal ${caseInputClassName}`}><option>-</option></select>
                    </label>
                    <div className="mt-[41px] flex flex-col gap-[40px]">
                        <Channel label="전화 상담"/>
                        <Channel label="이메일 상담"/>
                    </div>
                    <div className="mt-auto mb-[5px] grid grid-cols-[170fr_323fr] gap-[16px] pt-[24px]">
                        <button type="button" disabled className={caseCancelButtonClassName}>취소</button>
                        <button type="button" disabled className={casePrimaryButtonClassName}>변경 사항 저장</button>
                    </div>
                </AdminCard>

                <AdminCard title="대표 웹 미리보기" description="설정한 채널만 표시됩니다." className="min-h-[697px] p-[28px]! pt-[22px]!">
                    <p className={`mt-[59px] text-[22px] leading-[30px] font-bold ${primaryTextClassName}`}>무엇을 도와드릴까요?</p>
                    <AdminNote className="mt-[46px] min-h-[97px]">이용 중인 센터와 문의 유형을 선택해 주세요.<br/>답변은 대표 고객센터에서 확인할 수 있어요.</AdminNote>
                    <button type="button" disabled className={`mt-[46px] w-full ${casePrimaryButtonClassName}`}>문의 등록</button>
                    <button type="button" disabled className={`mt-[21px] w-full ${caseCancelButtonClassName}`}>내 문의 내역</button>
                </AdminCard>
            </div>
        </>
    );
}
