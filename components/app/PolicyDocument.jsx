'use client';

import BackButton from "@/components/app/BackButton";
import PolicyList from "@/components/app/PolicyList";
import {policyBoxClassName} from "@/components/app/commonClassNames";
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

// 약관의 조 하나. title: 조 제목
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

// 사업자 정보. title: 조 제목, officerLabel: 책임자 이름표 (개인정보 보호책임자, 위치정보관리책임자. 약관처럼 책임자를 적지 않는 글은 주지 않는다)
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

export default function PolicyDocument({title, fallbackHref, onClose = null, effectiveDate = POLICY_EFFECTIVE_DATE, children}) {
    const ContentTag = onClose === null ? 'main' : 'div';

    return (
        <div className="pb-[24px]">
            <header className="sticky top-0 z-10 -mt-[env(safe-area-inset-top)] bg-[var(--prot-color-supporting-fcfcfc)] px-[24px] pt-[calc(8px+env(safe-area-inset-top))] pb-[18px] dark:bg-[var(--prot-dark-background-main)]">
                <div className="flex h-[36px] items-center">
                    <BackButton fallbackHref={fallbackHref} onBack={onClose}/>
                </div>
            </header>

            {/* 약관 글은 길게 눌러 선택할 수 있다 (AppFrame 은 글자 선택을 막는다) */}
            <ContentTag className={`select-text px-[24px] font-normal ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>
                <h1 className={`font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] ${primaryTextClassName}`}>{title}</h1>
                <p className={`mt-[4px] ${tertiaryTextClassName}`}>시행일 {effectiveDate}</p>
                <div className="mt-[20px] flex flex-col gap-[20px]">{children}</div>
            </ContentTag>
        </div>
    );
}
