import BackButton from "@/components/app/BackButton";
import TrainerCodeCard from "@/components/trainer/TrainerCodeCard";
import {headerTitleClassName, primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";

export default function Page() {
    return (
        <div className="pb-[24px]">
            <header className="mx-[20px] mt-[12px] grid grid-cols-[1fr_auto_1fr] grid-rows-[22px] items-center">
                <BackButton fallbackHref="/trainer/users"/>
                <h1 className={`font-bold ${headerTitleClassName} ${primaryTextClassName}`}>회원 추가</h1>
            </header>

            <main className="px-[20px]">
                <h2 className={`mt-[18px] font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] ${primaryTextClassName}`}>
                    회원을 어떻게<br/>
                    연결할까요?
                </h2>
                <p className={`mt-[6px] font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${secondaryTextClassName}`}>회원이 PROT 앱에서 코치를 매칭하면 자동으로 목록에 추가됩니다.</p>

                <TrainerCodeCard/>
            </main>
        </div>
    );
}
