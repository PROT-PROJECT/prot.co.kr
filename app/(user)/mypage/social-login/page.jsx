import BackButton from "@/components/app/BackButton";
import SocialLinkList from "@/components/user/SocialLinkList";

// 회원앱 마이 > 로그인 연결. 시안이 없어 채팅 설정의 머리줄과 카드를 그대로 쓴다. 문구는 법적 문서 초안 S17 을 따랐다
export default function Page() {
    return (
        <div>
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[19px] pt-[12.13px]">
                <BackButton fallbackHref="/mypage" className="mt-[2.87px]"/>
                <h1 className="font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">로그인 연결</h1>
            </header>

            <main className="px-[20px]">
                <SocialLinkList/>
            </main>
        </div>
    );
}
