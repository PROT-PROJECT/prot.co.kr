import Link from "next/link";
import {OWNER_PRIVACY_PATH, OWNER_TERMS_PATH} from "@/lib/util/constants";
import {
    bodySmallClassName,
    borderColorClassName,
    primaryTextClassName,
    settingsCardClassName,
    settingsCardTitleClassName,
    surfaceClassName,
} from "@/components/owner/ownerClassNames";

const buttonClassName = `flex h-[40px] cursor-pointer items-center justify-center rounded-[10px] border px-[16px] font-semibold whitespace-nowrap ${bodySmallClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`;

const policyLinks = [
    {label: '서비스 이용약관', href: OWNER_TERMS_PATH},
    {label: '개인정보처리방침', href: OWNER_PRIVACY_PATH},
];

export default function SettingsPolicyCard({className = ''}) {
    return (
        <section aria-labelledby="settings-policy-title" className={`p-[24px] ${settingsCardClassName} ${className}`}>
            <h2 id="settings-policy-title" className={settingsCardTitleClassName}>약관 및 정책</h2>
            <div className="mt-[16px] flex flex-wrap gap-[8px]">
                {policyLinks.map(policyLink => (
                    <Link key={policyLink.href} href={policyLink.href} target="_blank" rel="noopener noreferrer" className={buttonClassName}>{policyLink.label}</Link>
                ))}
            </div>
        </section>
    );
}
