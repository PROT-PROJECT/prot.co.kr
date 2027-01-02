import {useQuery} from "@tanstack/react-query";
import trainersApi from "@/lib/api/trainersApi";

// 회원앱 트레이너 프로필 (GET /api/trainers/{trainer}, 06). 프로필확인과 예약(일정)의 트레이너 카드가 같은 키로 쓴다
// id 는 주소에서 온 글자라 숫자로 맞춘 키를 쓴다 (['trainers', 1]). 트레이너 목록 키(['trainers', form])와 앞부분이 같아 ['trainers'] 하나로 같이 무효화된다
// 프로필은 트레이너가 프로필을 저장할 때만 바뀌어 기본 staleTime(30초)을 그대로 쓴다 (06 화면별 API)
// 내 지금 센터 트레이너가 아니면 서버가 막고(이 헬스장의 트레이너가 아닙니다, 403) axiosInstance 가 알림으로 띄운다
// config: 이 값만 조용히 읽는 곳이 실패 알림을 끌 때 쓴다
export default function useTrainerQuery(trainerId, config) {
    return useQuery({
        queryKey: ['trainers', Number(trainerId)],
        queryFn: () => trainersApi.show(trainerId, {}, config).then(response => response.data.data),
    });
}
