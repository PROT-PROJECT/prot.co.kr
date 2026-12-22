import {useInfiniteQuery} from "@tanstack/react-query";
import trainerLessonsApi from "@/lib/api/trainer/trainerLessonsApi";
import {getNextPageParam} from "@/lib/util/utils";

// 트레이너 수업 목록 (GET /api/trainer/lessons). 홈 오늘의 일정(useTrainerTodayLessonsQuery)과 전체일정이 같이 쓴다
// 쿼리 키는 ['trainer', 'lessons', form] 이라 수업 시작, 종료, 예약 수락이 ['trainer', 'lessons'] 로 무효화한다
// form: 목록 조건 (date, status, center_user_id), enabled: 부를 수 있는지 (지금 센터를 확인했을 때. 센터가 없으면 서버가 거절한다, useTrainerCenterStatus 의 canLoadCenterData)
export default function useTrainerLessonsQuery(form, enabled) {
    return useInfiniteQuery({
        queryKey: ['trainer', 'lessons', form],
        queryFn: ({pageParam}) => trainerLessonsApi.index({...form, page: pageParam}).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
        enabled,
    });
}
