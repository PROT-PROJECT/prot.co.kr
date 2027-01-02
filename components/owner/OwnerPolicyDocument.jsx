import Link from "next/link";
import AuthLogo from "@/components/owner/AuthLogo";
import {bodySmallClassName, borderColorClassName, primaryTextClassName, secondaryTextClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";
import {PROT_ADDRESS, PROT_BUSINESS_NUMBER, PROT_CEO_NAME, PROT_COMPANY_NAME, PROT_EMAIL, PROT_PHONE, PROT_SUPPORT_HOURS} from "@/lib/util/constants";

const linkClassName = `underline underline-offset-2 ${primaryTextClassName}`;

// 본문 링크. 앱 안 주소와 다른 사이트 주소 모두 새 탭으로 연다
export function PolicyLink({href, children}) {
    return <Link href={href} target="_blank" rel="noopener noreferrer" className={linkClassName}>{children}</Link>;
}

export function PolicySection({title, children}) {
    return (
        <section className="mt-[32px]">
            <h2 className={`font-bold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>{title}</h2>
            <div className="mt-[8px] flex flex-col gap-[8px]">{children}</div>
        </section>
    );
}

export function PolicyTable({caption, headers, rows, columnClassNames}) {
    const cellClassName = `border px-[12px] py-[10px] text-left align-top wrap-anywhere ${borderColorClassName}`;
    const headerCellClassName = `${cellClassName} font-bold ${primaryTextClassName}`;

    return (
        <table className="w-full table-fixed border-collapse">
            <caption className="sr-only">{caption}</caption>
            <colgroup>
                {columnClassNames.map((columnClassName, index) => <col key={index} className={columnClassName}/>)}
            </colgroup>
            <thead className="bg-[var(--prot-color-surface-canvas)] dark:bg-[var(--prot-dark-background-secondary)]">
                <tr>
                    {headers.map(header => <th key={header} scope="col" className={headerCellClassName}>{header}</th>)}
                </tr>
            </thead>
            <tbody>
                {rows.map(([rowName, ...cells]) => (
                    <tr key={rowName}>
                        <th scope="row" className={headerCellClassName}>{rowName}</th>
                        {cells.map((cell, index) => <td key={index} className={cellClassName}>{cell}</td>)}
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

// title: 약관 제목, effectiveDate: 시행일 글자, children: PolicySection 들
export default function OwnerPolicyDocument({title, effectiveDate, children}) {
    return (
        <div className={`mx-auto w-full max-w-[848px] px-[24px] py-[55.43px] font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>
            <AuthLogo/>
            <main className="mt-[40px]">
                <h1 className={`font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] ${primaryTextClassName}`}>{title}</h1>
                <p className={`mt-[8px] ${tertiaryTextClassName}`}>시행일 {effectiveDate}</p>
                {children}
                <PolicySection title="사업자 정보">
                    <p>상호 {PROT_COMPANY_NAME}, 대표자 {PROT_CEO_NAME}, 사업자등록번호 {PROT_BUSINESS_NUMBER}</p>
                    <p>주소 {PROT_ADDRESS}</p>
                    <p>이메일 {PROT_EMAIL}, 전화 {PROT_PHONE} ({PROT_SUPPORT_HOURS})</p>
                </PolicySection>
            </main>
        </div>
    );
}
