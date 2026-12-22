import useTrainerLessonsQuery from "@/hooks/useTrainerLessonsQuery";
import {formatDate} from "@/lib/util/utils";

// 트레이너의 오늘 수업 (GET /api/trainer/lessons?date=오늘). 홈 오늘 PT 카드(첫 페이지 counts)와 오늘의 일정 행이 같이 쓴다
// 키와 조회는 전체일정과 같은 useTrainerLessonsQuery 다. 지금 센터를 확인한 뒤에만 부른다 (useTrainerCenterStatus 의 canLoadCenterData)
export default function useTrainerTodayLessonsQuery(canLoadCenterData) {
    return useTrainerLessonsQuery({date: formatDate(new Date())}, canLoadCenterData);
}
