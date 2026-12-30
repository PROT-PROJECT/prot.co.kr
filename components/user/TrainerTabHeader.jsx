import Link from "next/link";
import ThemeImg from "@/components/ThemeImg";

// 회원앱 트레이너 탭 머리줄. 트레이너 전체 탐색(/trainers, Figma 1:7887)과 등록한 트레이너(/trainers/mine, 1:8371)를 오간다
// 고른 탭은 화면 제목(h1)으로 크고 굵게, 다른 탭은 작은 회색 글자 링크로 그린다. 두 화면이 서로 오가는 연결은 Figma 에 없다 (퍼블리싱 결정.md 트레이너 머리줄 탭)
// 오른쪽 위 사람 더하기(1841:27901, 44x44)는 트레이너 개인 코드 입력(/sign-up/trainer)으로 간다 (Figma 13 휴대폰 인증과 트레이너 연결)
// selectedTab: all(트레이너 전체 탐색), mine(등록한 트레이너)

const titleClassName = 'font-extrabold whitespace-nowrap text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const linkClassName = 'relative cursor-pointer font-semibold whitespace-nowrap before:absolute before:inset-x-0 before:-top-[8px] text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]';

// className: 제목 글자 가운데에 맞추는 위 위치 (두 화면의 머리줄 위 여백이 달라 다르다)
function AddTrainerLink({className}) {
    return (
        <Link href="/sign-up/trainer" aria-label="트레이너 등록" className={`absolute right-[12px] flex size-[44px] cursor-pointer items-center justify-center ${className}`}>
            <ThemeImg src="/images/user-trainers/icon_person_add.svg" darkSrc="/images/user-trainers/icon_person_add_dark.svg" width={24} height={24} alt=""/>
        </Link>
    );
}

export default function TrainerTabHeader({selectedTab}) {
    if (selectedTab === 'mine') {
        return (
            // "트레이너" 와 "마이 트레이너" 는 글자 아래쪽 끝을 맞춘다
            <header className="relative flex items-end gap-[10px] px-[20px] pt-[12px]">
                <Link href="/trainers" className={`${linkClassName} before:-bottom-[4px]`}>트레이너</Link>
                <h1 className={titleClassName}>마이 트레이너</h1>
                <AddTrainerLink className="top-[6px]"/>
            </header>
        );
    }

    return (
        <header className="relative flex items-start gap-[21px] px-[20px] pt-[9px]">
            <h1 className={titleClassName}>트레이너</h1>
            <Link href="/trainers/mine" className={`${linkClassName} mt-[3px] before:-bottom-[6px]`}>마이 트레이너</Link>
            <AddTrainerLink className="top-[3px]"/>
        </header>
    );
}
