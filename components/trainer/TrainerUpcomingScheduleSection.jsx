'use client';

import useOpenInTrainerCenter from "@/hooks/useOpenInTrainerCenter";
import {UpcomingScheduleSection} from "@/components/app/NotificationBoard";

/*
 * 트레이너앱 알림의 다가오는 일정 줄. Figma 연결대로 수업 회원의 회원정보(1:11899, /trainer/users/{CenterUser id})로 간다
 * 다가오는 일정은 모든 근무 센터의 수업에서 고르지만(15-F7) 회원정보는 지금 센터의 담당 회원만 열린다 (ApiController::getManagedCenterUserOrFail)
 *   그래서 지금 센터가 아닌 센터의 수업이면 그 수업의 센터를 지금 센터로 고른 뒤 회원정보로 간다 (정해야할것 트레이너연동-7, useOpenInTrainerCenter)
 * 내 정보는 누를 때 읽는다. 401 이면 axios 가 내 정보를 비우는데(clearAuth) 요약 쿼리 값은 남아 이 줄이 다시 그려진다
 */
// upcomingSchedule: 줄에 그릴 값, lesson: 알림 요약의 upcoming_lesson (center_user_id, center)
export default function TrainerUpcomingScheduleSection({upcomingSchedule, lesson}) {
    const {handleLinkClick} = useOpenInTrainerCenter();
    const userHref = `/trainer/users/${lesson.center_user_id}`;

    return <UpcomingScheduleSection upcomingSchedule={upcomingSchedule} href={userHref} onClick={(event) => handleLinkClick(event, userHref, lesson.center.id)}/>;
}
