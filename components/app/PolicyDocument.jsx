'use client';

import BackButton from "@/components/app/BackButton";
import PolicyList from "@/components/app/PolicyList";
import {fixedBottomClassName, labelClassName, policyBoxClassName, primaryButtonClassName} from "@/components/app/commonClassNames";
import {
    POLICY_EFFECTIVE_DATE,
    PROT_ADDRESS,
    PROT_BUSINESS_NUMBER,
    PROT_CEO_NAME,
    PROT_COMPANY_NAME,
    PROT_EMAIL,
    PROT_PHONE,
    PROT_SUPPORT_HOURS,
} from "@/lib/util/constants";

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const tertiaryTextClassName = 'text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

export function PolicySection({title, children}) {
    return (
        <section>
            <h2 className={`pb-[4px] font-bold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>{title}</h2>
            <div className="flex flex-col gap-[6px]">{children}</div>
        </section>
    );
}

export function PolicySubsection({title, children}) {
    return (
        <div className="mt-[6px] flex flex-col gap-[6px]">
            <h3 className={`font-bold ${primaryTextClassName}`}>{title}</h3>
            {children}
        </div>
    );
}

export function PolicyDetailList({details, className = ''}) {
    return (
        <dl className={`flex flex-col gap-[4px] ${className}`}>
            {details.map(([label, value]) => (
                <div key={label} className="flex gap-[8px]">
                    <dt className={`w-[64px] flex-none ${tertiaryTextClassName}`}>{label}</dt>
                    <dd className="min-w-0 flex-1">{value}</dd>
                </div>
            ))}
        </dl>
    );
}

export function PolicyStackedList({details, className = ''}) {
    return (
        <dl className={`flex flex-col gap-[8px] ${className}`}>
            {details.map(([label, value]) => (
                <div key={label}>
                    <dt className={`font-bold ${primaryTextClassName}`}>{label}</dt>
                    <dd className="mt-[2px] wrap-anywhere">{value}</dd>
                </div>
            ))}
        </dl>
    );
}

export function PolicyCards({rows}) {
    return (
        <ul className="flex flex-col gap-[8px]">
            {rows.map(row => (
                <li key={row.name} className={policyBoxClassName}>
                    <p className={`font-bold ${primaryTextClassName}`}>{row.name}</p>
                    <PolicyDetailList details={row.details} className="mt-[6px]"/>
                </li>
            ))}
        </ul>
    );
}

export function PolicyCompanySection({title = '사업자 정보', officerLabel = null, children}) {
    return (
        <PolicySection title={title}>
            <PolicyList isOrdered={false}>
                {officerLabel !== null && <li>{officerLabel}: {PROT_CEO_NAME} (대표)</li>}
                <li>상호: {PROT_COMPANY_NAME}</li>
                <li>대표자: {PROT_CEO_NAME}</li>
                <li>사업자등록번호: {PROT_BUSINESS_NUMBER}</li>
                <li>주소: {PROT_ADDRESS}</li>
                <li>이메일: {PROT_EMAIL}</li>
                <li>전화: {PROT_PHONE} ({PROT_SUPPORT_HOURS})</li>
            </PolicyList>
            {children}
        </PolicySection>
    );
}

export default function PolicyDocument({title, fallbackHref, onClose = null, children}) {
    const ContentTag = onClose === null ? 'main' : 'div';

    return (
        <div className={onClose === null ? 'pb-[24px]' : 'pb-[96px]'}>
            <header className="sticky top-0 z-10 -mt-[env(safe-area-inset-top)] bg-[var(--prot-color-supporting-fcfcfc)] px-[24px] pt-[calc(8px+env(safe-area-inset-top))] pb-[18px] dark:bg-[var(--prot-dark-background-main)]">
                <div className="flex h-[36px] items-center">
                    <BackButton fallbackHref={fallbackHref} onBack={onClose}/>
                </div>
            </header>

            <ContentTag className={`select-text px-[24px] font-normal ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>
                <h1 className={`font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] ${primaryTextClassName}`}>{title}</h1>
                <p className={`mt-[4px] ${tertiaryTextClassName}`}>시행일 {POLICY_EFFECTIVE_DATE}</p>
                <div className="mt-[20px] flex flex-col gap-[20px]">{children}</div>
            </ContentTag>

            {onClose !== null && (
                <div className={`bg-[var(--prot-color-supporting-fcfcfc)] px-[24px] pt-[20px] pb-[calc(24px+env(safe-area-inset-bottom))] dark:bg-[var(--prot-dark-background-main)] ${fixedBottomClassName}`}>
                    <button type="button" onClick={onClose} className={`h-[52px] w-full ${primaryButtonClassName} ${labelClassName}`}>
                        확인했어요
                    </button>
                </div>
            )}
        </div>
    );
}
