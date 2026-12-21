import TrainerTabHeader from "@/components/user/TrainerTabHeader";
import UserTabBar from "@/components/user/UserTabBar";
import UserTrainerBoard from "@/components/user/UserTrainerBoard";

export default function Page() {
    return (
        <div className="pb-[128px]">
            <TrainerTabHeader selectedTab="mine"/>

            <main>
                <UserTrainerBoard isMine/>
            </main>

            <UserTabBar selectedTabKey="trainer"/>
        </div>
    );
}
