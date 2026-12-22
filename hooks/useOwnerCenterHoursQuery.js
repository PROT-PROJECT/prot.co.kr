import {useQuery} from "@tanstack/react-query";
import ownerCenterHoursApi from "@/lib/api/owner/ownerCenterHoursApi";

// 대표 지금 센터 요일별 시간 쿼리 키 (type 은 CenterHourType). 저장한 뒤 ['owner', 'center-hours'] 로 무효화한다
export const getOwnerCenterHoursQueryKey = (type) => ['owner', 'center-hours', type];

/*
 * 대표 지금 센터의 요일별 시간 8줄 (02, 05). 월 ~ 일, 공휴일 순서로 온다
 * 운영 시간(OPERATION)은 설정 헬스장 정보, 상담 시간(CONSULTATION)은 상담 시간 설정 모달과 센터 미리보기의 전화 줄 아래 문구가 쓴다
 * options: useQuery 옵션 (띄운 화면은 enabled 로 열 때 받는다)
 */
export default function useOwnerCenterHoursQuery(type, options = {}) {
    return useQuery({
        queryKey: getOwnerCenterHoursQueryKey(type),
        queryFn: () => ownerCenterHoursApi.index({type}).then(response => response.data.data),
        ...options,
    });
}
