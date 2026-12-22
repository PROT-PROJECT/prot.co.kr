import Link from "next/link";

// 회원앱 트레이너 탭 머리줄. 트레이너 전체 탐색(/trainers, Figma 1:7887)과 등록한 트레이너(/trainers/mine, 1:8371)를 오간다
// 고른 탭은 화면 제목(h1)으로 크고 굵게, 다른 탭은 작은 회색 글자 링크로 그린다. 두 화면이 서로 오가는 연결은 Figma 에 없다 (퍼블리싱 결정.md 트레이너 머리줄 탭)
// 어느 탭을 보고 있는지 더 잘 구분되게 해달라는 고객 요청(12-11)으로, 고른 탭 글자 아래에 소식 탭(NewsTabList)과 같은 brand primary 2px 밑줄을 둔다
// selectedTab: all(트레이너 전체 탐색), mine(등록한 트레이너)

// 밑줄은 글자 줄 아래 2px 띄운 자리다. 바로 아래 검색창(전체 탐색 11px, 등록한 트레이너 8px 아래)과 겹치지 않는다
const titleClassName = 'relative font-extrabold whitespace-nowrap text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)] after:absolute after:inset-x-0 after:-bottom-[4px] after:h-[2px] after:rounded-[2px] after:bg-[var(--prot-color-brand-primary)] dark:after:bg-[var(--prot-dark-brand-primary)]';

const linkClassName = 'relative cursor-pointer font-semibold whitespace-nowrap before:absolute before:inset-x-0 before:-top-[8px] text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]';

export default function TrainerTabHeader({selectedTab}) {
    if (selectedTab === 'mine') {
        return (
            // "트레이너" 와 "마이 트레이너" 는 글자 아래쪽 끝을 맞춘다
            <header className="flex items-end gap-[10px] px-[20px] pt-[12px]">
                <Link href="/trainers" className={`${linkClassName} before:-bottom-[4px]`}>트레이너</Link>
                <h1 className={titleClassName}>마이 트레이너</h1>
            </header>
        );
    }

    return (
        <header className="flex items-start gap-[21px] px-[20px] pt-[9px]">
            <h1 className={titleClassName}>트레이너</h1>
            <Link href="/trainers/mine" className={`${linkClassName} mt-[3px] before:-bottom-[6px]`}>마이 트레이너</Link>
        </header>
    );
}
