import BackButton from "@/components/app/BackButton";
import TrainerUserDetail from "@/components/trainer/TrainerUserDetail";
import {headerTitleClassName, primaryTextClassName} from "@/components/trainer/trainerClassNames";

export default async function Page(props) {
    const params = await props.params;
    return (
        <div className="pb-[21px]">
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[20px] pt-[12px]">
                <BackButton fallbackHref="/trainer/users" className="mt-[1px]"/>
                <h1 className={`relative left-[1px] font-semibold ${headerTitleClassName} ${primaryTextClassName}`}>회원 상세</h1>
            </header>

            <main className="px-[20px]">
                <TrainerUserDetail centerUserId={params.id}/>
            </main>
        </div>
    );
}
