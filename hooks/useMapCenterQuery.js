import {useSearchParams} from "next/navigation";
import useCenterQuery from "@/hooks/useCenterQuery";

// 길찾기 화면 주소의 center_id(센터 고르기 화면이 넘긴 고른 센터)와 그 센터 자세히보기. 길찾기 카드(CenterMapCard)와 지도(CenterMapView)가 같이 쓴다
// 주소를 읽어서(useSearchParams) 쓰는 컴포넌트를 Suspense 로 감싼다
export default function useMapCenterQuery() {
    const centerId = useSearchParams().get('center_id');
    const centerQuery = useCenterQuery(centerId, {enabled: Boolean(centerId)});

    return {centerId, centerQuery};
}
