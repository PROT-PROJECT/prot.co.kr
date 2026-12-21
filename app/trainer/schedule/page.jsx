import TrainerTabBar from "@/components/trainer/TrainerTabBar";
import AvailabilityRegister from "@/components/trainer/AvailabilityRegister";
import TrainerWeekSchedule from "@/components/trainer/TrainerWeekSchedule";

export default function Page() {
    return (
        <div className="pb-[200px]">
            <TrainerWeekSchedule/>

            <TrainerTabBar selectedTabKey="schedule"/>
            <AvailabilityRegister/>
        </div>
    );
}
