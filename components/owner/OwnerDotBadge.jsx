import {captionClassName} from "@/components/owner/ownerClassNames";

export default function OwnerDotBadge({label, tone, className, dotClassName = ''}) {
    return (
        <span className={`flex gap-[5px] rounded-[var(--prot-shared-cornerradius-6,6px)] font-bold whitespace-nowrap ${captionClassName} ${tone.className} ${className}`}>
            <span className={`size-[5px] flex-none rounded-[var(--prot-shared-cornerradius-2-5,2.5px)] ${tone.dotClassName} ${dotClassName}`}/>
            {label}
        </span>
    );
}
