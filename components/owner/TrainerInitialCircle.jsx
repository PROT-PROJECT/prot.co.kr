import {getNameInitial} from "@/lib/util/utils";

// 대표 웹 표의 담당 트레이너 이름 첫 글자 원 (26px). 결제 내역 담당 트레이너와 회원 관리 담당 트레이너(Figma 수정본 986 트레이너 이니셜)가 같이 쓴다
// 밝은 시안은 회색 원에 흰 글자, 다크 시안은 #1c1c1c 원에 회색 글자다. 글자 굵기만 표마다 달라(결제 내역 ExtraBold, 회원 관리 SemiBold) 쓰는 쪽이 준다
// name: 트레이너 이름, weightClassName: 글자 굵기 클래스
export default function TrainerInitialCircle({name, weightClassName, isSelected = false}) {
    return (
        <span aria-hidden="true" className={`flex size-[26px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-13,13px)] text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${isSelected ? 'bg-[var(--prot-color-brand-primary)] text-white dark:bg-[var(--prot-dark-brand-primary)]' : 'bg-[var(--prot-color-text-secondary)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-background-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]'} ${weightClassName}`}>
            {getNameInitial(name)}
        </span>
    );
}
