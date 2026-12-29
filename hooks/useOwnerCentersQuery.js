import {useQuery} from "@tanstack/react-query";
import ownerCentersApi from "@/lib/api/owner/ownerCentersApi";

// 대표의 지점 목록. 지점 바꾸기 메뉴(OwnerGymSwitchMenu)와 같은 쿼리를 쓴다
export default function useOwnerCentersQuery({enabled = true} = {}) {
    return useQuery({
        queryKey: ['owner', 'centers'],
        queryFn: () => ownerCentersApi.index().then(response => response.data.data),
        enabled,
    });
}
