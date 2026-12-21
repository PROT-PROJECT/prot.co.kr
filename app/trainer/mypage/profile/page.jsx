import BackButton from "@/components/app/BackButton";
import TrainerMyProfile from "@/components/trainer/TrainerMyProfile";

export default function Page() {
    return (
        <div className="pb-[144px]">
            <header className="px-[20px] pt-[12px] pb-[14px]">
                <BackButton fallbackHref="/trainer/mypage"/>
            </header>

            <main className="px-[20px]">
                <TrainerMyProfile/>
            </main>
        </div>
    );
}
