import {badgeTones, captionClassName} from "@/components/owner/ownerClassNames";

export default function AppWithdrawnBadge({className = ''}) {
    return (
        <span className={`flex h-[24px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-6,6px)] px-[8px] font-bold whitespace-nowrap ${captionClassName} ${badgeTones.inactive.className} ${className}`}>
            앱 탈퇴
        </span>
    );
}
