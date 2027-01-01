import {Fragment, useState} from "react";
import ThemeImg from "@/components/ThemeImg";
import {bottomFadeClassName, fixedBottomClassName, primaryButtonClassName} from "@/components/app/commonClassNames";
import PolicyOverlay from "@/components/app/PolicyOverlay";

// 가입 화면의 약관 동의 카드. Figma 회원가입 이름, 휴대폰, 약관 프레임(1:3717)의 PROT / Card / Patterns (Kind=Content 39). 회원가입과 트레이너 가입이 같이 쓴다
// 전체 동의는 모든 항목을 한 번에 켜고 끈다. 항목 [보기] 는 그 약관 글(Policy)을 가입 화면 위에 겹쳐 띄운다 (PolicyOverlay). 화면을 옮기면 입력한 이름과 인증 상태가 사라진다
// 만 14세 확인처럼 보여줄 글이 없는 항목은 [보기] 를 그리지 않는다
// agreements: 항목 목록 ({key, tag, label, isRequired, rowClassName, Policy, hint}), register, setValue: 가입 폼의 react-hook-form 함수 (값은 agrees.{key}), agrees: 지금 동의 값, allLabel: 전체 동의 줄의 글

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const checkCircleClassName = 'flex flex-none items-center justify-center border';

const checkedCircleClassName = 'border-transparent bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]';

// 켜진 전체 동의. 화면 프레임에 켜진 모습이 없어 Component PROT / Checkbox (Checked, 12:19973)대로 테두리 1px #171717 15% 를 남긴다. Checkbox 원본에 다크 변형이 없어 다크는 항목의 켜진 모습과 같다
const checkedAllCircleClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-15)] bg-[var(--prot-color-brand-primary)] dark:border-transparent dark:bg-[var(--prot-dark-brand-primary)]';

const uncheckedCircleClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-15)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

const viewButtonClassName = 'relative flex-none cursor-pointer before:absolute before:-inset-y-[6px] before:-left-[4px] before:-right-[10px] font-normal whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]';

// 동의 원 안의 체크 표시
function CheckIcon() {
    return <ThemeImg className="flex-none" src="/images/app-sign-up/icon_check.svg" darkSrc="/images/app-sign-up/icon_check_dark.svg" width={10} height={10} alt=""/>;
}

export default function SignUpAgreements({agreements, register, setValue, agrees, allLabel = '전체 동의'}) {
    // 보기를 눌러 약관 글을 띄운 항목. 없으면 null
    const [openedAgreement, setOpenedAgreement] = useState(null);
    const isAllAgreed = agreements.every(agreement => agrees[agreement.key]);

    const changeAllAgreed = (event) => {
        agreements.forEach(agreement => setValue(`agrees.${agreement.key}`, event.target.checked));
    };

    return (
        <div className="mt-[14px] rounded-[12px] bg-[var(--prot-color-supporting-f7f7f7)] px-[14px] pt-[12px] pb-[30px] dark:bg-[var(--prot-dark-background-secondary)]">
            <label className="relative flex cursor-pointer items-center gap-[10px] before:absolute before:inset-x-0 before:-top-[12px] before:-bottom-[7px]">
                <input type="checkbox" checked={isAllAgreed} onChange={changeAllAgreed} className="sr-only"/>
                <span className={`size-[20px] rounded-[20px] ${checkCircleClassName} ${isAllAgreed ? checkedAllCircleClassName : uncheckedCircleClassName}`}>
                    {isAllAgreed && <CheckIcon/>}
                </span>
                <span className={`min-w-0 font-bold ${bodySmallClassName} text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`}>{allLabel}</span>
            </label>
            <ul>
                {agreements.map(agreement => (
                    <Fragment key={agreement.key}>
                    <li className={`flex items-center gap-[10px] pl-[30px] ${agreement.rowClassName}`}>
                        <label className="relative flex min-w-0 flex-1 cursor-pointer items-center gap-[10px] before:absolute before:inset-x-0 before:-inset-y-[6px]">
                            <input type="checkbox" {...register(`agrees.${agreement.key}`)} className="sr-only"/>
                            <span className={`size-[16px] rounded-[16px] ${checkCircleClassName} ${agrees[agreement.key] ? checkedCircleClassName : uncheckedCircleClassName}`}>
                                {agrees[agreement.key] && <CheckIcon/>}
                            </span>
                            <span className={`flex min-w-0 flex-1 items-start gap-[4px] ${bodySmallClassName}`}>
                                <span className={`flex-none font-bold whitespace-nowrap ${agreement.isRequired ? 'text-[color:var(--prot-color-text-accent-contrast)] dark:text-[color:var(--prot-dark-text-primary)]' : 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]'}`}>{agreement.tag}</span>
                                <span className="min-w-0 font-normal text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{agreement.label}</span>
                            </span>
                        </label>
                        {agreement.Policy && <button type="button" aria-haspopup="dialog" aria-label={`${agreement.label} 보기`} onClick={() => setOpenedAgreement(agreement)} className={viewButtonClassName}>보기</button>}
                    </li>
                    {agreement.hint && <li className="pl-[56px] text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] break-keep text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">{agreement.hint}</li>}
                    </Fragment>
                ))}
            </ul>
            {openedAgreement !== null && (
                // Figma '가입 정보 / 서비스 이용약관' (1836:40084) 의 아래 [확인했어요]
                <PolicyOverlay label={openedAgreement.label} onClose={() => setOpenedAgreement(null)}>
                    <div className="pb-[90px]">
                        <openedAgreement.Policy onClose={() => setOpenedAgreement(null)}/>
                    </div>
                    <div className={`px-[20px] pt-[14px] pb-[calc(24px+env(safe-area-inset-bottom))] ${fixedBottomClassName} ${bottomFadeClassName}`}>
                        <button type="button" onClick={() => setOpenedAgreement(null)} className={`h-[52px] w-full ${primaryButtonClassName}`}>확인했어요</button>
                    </div>
                </PolicyOverlay>
            )}
        </div>
    );
}
