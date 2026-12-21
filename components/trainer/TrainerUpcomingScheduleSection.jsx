'use client';

import useOpenInTrainerCenter from "@/hooks/useOpenInTrainerCenter";
import {UpcomingScheduleSection} from "@/components/app/NotificationBoard";

export default function TrainerUpcomingScheduleSection({upcomingSchedule, lesson}) {
    const {handleLinkClick} = useOpenInTrainerCenter();
    const userHref = `/trainer/users/${lesson.center_user_id}`;

    return <UpcomingScheduleSection upcomingSchedule={upcomingSchedule} href={userHref} onClick={(event) => handleLinkClick(event, userHref, lesson.center.id)}/>;
}
