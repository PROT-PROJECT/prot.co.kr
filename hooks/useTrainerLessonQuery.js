import {useQuery} from "@tanstack/react-query";
import trainerLessonsApi from "@/lib/api/trainer/trainerLessonsApi";

/*
 * 트레이너 수업 하나 (GET /api/trainer/lessons/{id}, 설계 08 화면별 API 58 ~ 63)
 * 수업 진행 중, 수업일지 작성과 수정, 수업일지 확인이 같이 쓴다. 세트, 메모, 일지가 바뀌는 화면이라 staleTime 0 으로 매번 다시 받는다
 * 키가 수업 목록(['trainer', 'lessons', form])과 앞부분이 같아 수업 시작, 종료, 일지 저장이 함께 무효화한다
 * 수업 상세는 지금 센터의 내 수업만 열린다. 다른 센터 수업은 서버가 '본인 수업이 아닙니다.' 로 거절한다 (ApiController::checkTrainerLessonOrFail). 센터 확인은 기다리지 않는다
 */
export const trainerLessonQueryKey = (lessonId) => ['trainer', 'lessons', lessonId];

export default function useTrainerLessonQuery(lessonId, options = {}) {
    return useQuery({
        queryKey: trainerLessonQueryKey(lessonId),
        queryFn: () => trainerLessonsApi.show(lessonId).then(response => response.data.data),
        staleTime: 0,
        ...options,
    });
}
