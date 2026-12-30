'use client';

import {useId} from "react";
import Link from "next/link";
import ThemeImg from "@/components/ThemeImg";
import CenterModal from "@/components/app/CenterModal";
import AuthCheckBox from "@/components/owner/AuthCheckBox";
import {authDescriptionClassName, authSubmitClassName} from "@/components/owner/authClassNames";
import {bodySmallClassName, borderColorClassName, dialogTitleClassName, modalPanelClassName, primaryTextClassName, surfaceClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";
import {OWNER_PRIVACY_PATH, OWNER_TERMS_PATH} from "@/lib/util/constants";

// 센터 가입의 약관 확인 창. Figma 센터 가입 / 약관과 위탁계약의 대표 약관 동의다. 계정 만들기의 '약관 확인하고 계속하기' 로 띄운다
// 필수 두 항목만 가입 요청(agrees)에 있다. 선택 두 항목(마케팅, 위치기반)은 서버에 없어 누를 수 없다. 전체 동의는 누를 수 있는 항목을 한 번에 켜고 끈다
// 시안의 다음 단계인 처리위탁 부속합의서 확인과 전자서명은 서버와 문서가 없어 두지 않았고, 여기서 바로 가입을 마친다
const agreements = [
    {key: 'terms', label: '[필수] 프로티 파트너 이용약관', href: OWNER_TERMS_PATH},
    {key: 'privacy', label: '[필수] 개인정보 수집·이용 동의', href: OWNER_PRIVACY_PATH},
    {key: null, label: '[선택] 마케팅 정보 수신', href: null},
    {key: null, label: '[선택] 위치기반서비스 이용약관', href: null},
];

const rowClassName = 'flex min-h-[36px] items-center gap-[12px]';

// agrees: {terms, privacy}, onChangeAgree(key, checked), onSubmit: 가입
export default function SignUpTermsModal({isOpen, onClose, agrees, onChangeAgree, onSubmit, isSubmitting}) {
    const titleId = useId();
    const isAllAgreed = agrees.terms && agrees.privacy;

    return (
        <CenterModal isOpen={isOpen} onClose={onClose} dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy={titleId} panelClassName={`p-[28px] ${modalPanelClassName}`}>
            <div className="flex items-start justify-between gap-[12px]">
                <h2 id={titleId} className={dialogTitleClassName}>가입 약관을 확인해 주세요</h2>
                <button type="button" onClick={onClose} disabled={isSubmitting} aria-label="닫기" className="flex size-[24px] flex-none cursor-pointer items-center justify-center disabled:cursor-default">
                    <ThemeImg className="size-[18px]" src="/images/app-common/icon_close.svg" darkSrc="/images/app-common/icon_close_dark.svg" width={18} height={18} alt=""/>
                </button>
            </div>
            <p className={`mt-[8px] break-keep ${authDescriptionClassName}`}>필수 항목만 선택해도 가입할 수 있어요.</p>

            <label className={`mt-[16px] cursor-pointer border-b pb-[8px] ${rowClassName} ${borderColorClassName}`}>
                <input type="checkbox" checked={isAllAgreed} onChange={event => ['terms', 'privacy'].forEach(key => onChangeAgree(key, event.target.checked))} className="peer sr-only"/>
                <AuthCheckBox checked={isAllAgreed}/>
                <span className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>전체 동의 (선택 항목 포함)</span>
            </label>

            <ul className="mt-[8px]">
                {agreements.map(agreement => (
                    <li key={agreement.label} className={rowClassName}>
                        <label className={`flex min-w-0 flex-1 items-center gap-[12px] ${agreement.key === null ? 'cursor-default opacity-40' : 'cursor-pointer'}`}>
                            <input type="checkbox" disabled={agreement.key === null} checked={agreement.key !== null && agrees[agreement.key]} onChange={event => onChangeAgree(agreement.key, event.target.checked)} className="peer sr-only"/>
                            <AuthCheckBox checked={agreement.key !== null && agrees[agreement.key]}/>
                            <span className={`min-w-0 ${bodySmallClassName} ${primaryTextClassName}`}>{agreement.label}</span>
                        </label>
                        {/* 이 화면을 떠나면 입력한 계정 값이 사라져서 새 탭으로 연다 */}
                        {agreement.href !== null && <Link href={agreement.href} target="_blank" aria-label={`${agreement.label} 보기`} className={`flex-none px-[4px] ${bodySmallClassName} ${tertiaryTextClassName}`}>›</Link>}
                    </li>
                ))}
            </ul>
            <Link href={OWNER_PRIVACY_PATH} target="_blank" className={`mt-[12px] inline-block font-semibold ${bodySmallClassName} ${tertiaryTextClassName}`}>개인정보 처리방침 보기 ›</Link>

            <div className="mt-[20px] flex gap-[8px]">
                <button type="button" onClick={onClose} disabled={isSubmitting} className={`h-[52px] flex-1 cursor-pointer rounded-[14px] border font-bold disabled:cursor-default ${bodySmallClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`}>이전</button>
                <button type="button" onClick={onSubmit} disabled={!isAllAgreed || isSubmitting} className={`!flex-[2] ${authSubmitClassName}`}>가입 완료</button>
            </div>
        </CenterModal>
    );
}
