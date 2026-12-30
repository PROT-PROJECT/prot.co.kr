import {primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";

// 본문 맨 위 제목 줄 (Figma 본사 화면 공통): 제목, 회색 설명 한 줄, 오른쪽 조건 고르기
export default function AdminPageHeader({title, description = null, children = null}) {
    return (
        <div className={`flex flex-wrap items-start justify-between gap-[12px] ${description === null ? 'mb-[24px]' : 'mb-[35px]'}`}>
            <div className="min-w-0">
                <h1 className={`text-[24px] leading-[32px] font-bold tracking-[-0.015em] ${primaryTextClassName}`}>{title}</h1>
                {description !== null && <p className={`mt-[11px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${secondaryTextClassName}`}>{description}</p>}
            </div>
            {children !== null && <div className="flex flex-none items-center gap-[8px]">{children}</div>}
        </div>
    );
}
