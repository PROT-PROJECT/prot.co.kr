import BackButton from "@/components/app/BackButton";
import TrainerActionBar from "@/components/user/TrainerActionBar";
import UserTrainerReviews, {TrainerReviewsTitle} from "@/components/user/UserTrainerReviews";

export default async function Page(props) {
    const params = await props.params;
    return (
        <div className="pb-[calc(108px+env(safe-area-inset-bottom))]">
            <header className="grid grid-cols-[minmax(22px,1fr)_auto_minmax(22px,1fr)] items-center px-[20px] pt-[12px] pb-[14px]">
                <BackButton fallbackHref="/trainers"/>
                <TrainerReviewsTitle trainerId={params.id}/>
            </header>

            <main className="px-[20px]">
                <UserTrainerReviews trainerId={params.id}/>
            </main>

            <TrainerActionBar trainerId={params.id}/>
        </div>
    );
}
