import Link from "next/link";
import BackButton from "@/components/app/BackButton";
import TrainerTabBar from "@/components/trainer/TrainerTabBar";
import TrainerUserRoutines from "@/components/trainer/TrainerUserRoutines";
import UserJournalTitle from "@/components/trainer/UserJournalTitle";
import FloatingAddIcon from "@/components/trainer/FloatingAddIcon";
import {floatingButtonBarClassName, floatingButtonClassName} from "@/components/trainer/trainerClassNames";

export default async function Page(props) {
    const params = await props.params;
    const routineFormHref = `/trainer/users/${params.id}/routines/new`;

    return (
        <div className="pb-[179.44px]">
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[20px] pt-[12px]">
                <BackButton fallbackHref={`/trainer/users/${params.id}`} className="mt-[1px]"/>
                <UserJournalTitle centerUserId={params.id}/>
            </header>

            <main className="mt-[22px] px-[20px]">
                <TrainerUserRoutines centerUserId={params.id}/>
            </main>

            <TrainerTabBar selectedTabKey="users"/>

            <div className={floatingButtonBarClassName}>
                <Link href={routineFormHref} aria-label="회원 일지 작성" className={`drop-shadow-[0px_5.053px_6.316px_rgba(245,67,54,0.15)] ${floatingButtonClassName}`}>
                    <FloatingAddIcon/>
                </Link>
            </div>
        </div>
    );
}
