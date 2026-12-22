import {Suspense} from "react";
import Link from "next/link";
import TrainerTabBar from "@/components/trainer/TrainerTabBar";
import UserBoard from "@/components/trainer/UserBoard";
import FloatingAddIcon from "@/components/trainer/FloatingAddIcon";
import {floatingButtonBarClassName, floatingButtonClassName} from "@/components/trainer/trainerClassNames";

// 트레이너앱 회원 목록. Figma 회원_트레이너(1:11689), 다크(31:27363) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// Figma 는 회원 목록을 505px 높이의 안쪽 스크롤로 그렸다. 문서 스크롤로 바꾸고 모든 행을 그린다
// 이동: 오른쪽 아래 + 버튼 → 회원추가(1:11997, /trainer/users/add). 회원 행은 UserBoard 에 적었다
// 검색, 칩, 회원 행은 담당 회원 API 로 UserBoard 가 그린다

export default function Page() {
    return (
        // Figma 본문 영역은 아래 90px 위에서 끝나고 그 안 아래 여백이 110px 이라, 끝까지 스크롤하면 마지막 행이 화면 아래 200px 위에 온다
        // 바탕색, 글자색, 화면 높이는 레이아웃이 정한다
        <div className="pb-[200px]">
            <header className="px-[20px] pt-[12px] pb-[6px]">
                <h1 className="font-extrabold whitespace-nowrap text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">회원</h1>
            </header>

            <main>
                {/* 칩, 검색어 주소(?status=, ?word=)를 읽는 부분만 따로 기다린다. 정적 렌더에서 화면 전체가 클라이언트 렌더로 넘어가지 않게 한다 */}
                <Suspense fallback={null}>
                    <UserBoard/>
                </Suspense>
            </main>

            <TrainerTabBar selectedTabKey="users"/>

            {/* PROT / Icon Button (Kind=Icon Button 42). 화면에 고정되는 버튼이라 PC 에서도 앱 폭 안 오른쪽 아래에 둔다 */}
            {/* Figma 는 탭바(아래 20px)보다 10px 위에 둔다. 탭바를 아래 29px 로 통일해서 같은 10px 간격이 되게 9px 올린다 (Figma 아래 92px → 101px) */}
            {/* 탭바 뒤 띠보다 위에 그려지게 탭바 다음에 둔다. 다크 시안은 그림자가 없고 + 가 회색이다 */}
            <div className={floatingButtonBarClassName}>
                <Link href="/trainer/users/add" aria-label="회원 추가" className={`drop-shadow-[0px_5.053px_6.316px_rgba(245,67,54,0.25)] ${floatingButtonClassName}`}>
                    <FloatingAddIcon/>
                </Link>
            </div>
        </div>
    );
}
