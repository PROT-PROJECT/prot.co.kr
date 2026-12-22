import BackButton from "@/components/app/BackButton";

// 가입 단계 화면(센터 선택, 길찾기, 닉네임작성, 트레이너 등록)의 머리줄. 왼쪽 뒤로가기와 가운데 제목
// 제목은 Figma 에서 왼쪽 여백(4px)이 있어 가운데보다 2px 오른쪽에 있다. 오른쪽 22px 칸은 Figma 에서 투명한 아이콘 자리다
// title: 머리줄 제목, fallbackHref: 돌아갈 기록이 없을 때 갈 화면 (BackButton)
export default function SignUpStepHeader({title, fallbackHref}) {
    return (
        <header className="flex h-[22px] items-center justify-between gap-[8px]">
            <BackButton fallbackHref={fallbackHref}/>
            <h1 className="min-w-0 truncate pl-[4px] font-semibold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{title}</h1>
            <span className="size-[22px] flex-none" aria-hidden="true"/>
        </header>
    );
}
