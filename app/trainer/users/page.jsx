import {Suspense} from "react";
import Link from "next/link";
import TrainerTabBar from "@/components/trainer/TrainerTabBar";
import UserBoard from "@/components/trainer/UserBoard";
import FloatingAddIcon from "@/components/trainer/FloatingAddIcon";
import {floatingButtonBarClassName, floatingButtonClassName} from "@/components/trainer/trainerClassNames";

export default function Page() {
    return (
        <div className="pb-[200px]">
            <header className="px-[20px] pt-[12px] pb-[6px]">
                <h1 className="font-extrabold whitespace-nowrap text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">회원</h1>
            </header>

            <main>
                <Suspense fallback={null}>
                    <UserBoard/>
                </Suspense>
            </main>

            <TrainerTabBar selectedTabKey="users"/>

            <div className={floatingButtonBarClassName}>
                <Link href="/trainer/users/add" aria-label="회원 추가" className={`drop-shadow-[0px_5.053px_6.316px_rgba(245,67,54,0.25)] ${floatingButtonClassName}`}>
                    <FloatingAddIcon/>
                </Link>
            </div>
        </div>
    );
}
