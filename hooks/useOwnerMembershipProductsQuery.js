import {useQuery} from "@tanstack/react-query";
import ownerMembershipProductsApi from "@/lib/api/owner/ownerMembershipProductsApi";

// 대표 지금 센터 회원권 상품 전체 쿼리 키 (04). 추가, 수정, 노출, 삭제 뒤 무효화한다
export const ownerMembershipProductsQueryKey = ['owner', 'membership-products'];

/*
 * 대표 지금 센터 회원권 상품 전체 (숨긴 상품 포함, 순서대로). 설정 헬스장 상품의 정기 회원권 카드와 설정 헬스장 정보의 센터 미리보기(노출 상품)가 같이 쓴다
 * options: useQuery 옵션 (미리보기는 enabled 로 열 때 받는다)
 */
export default function useOwnerMembershipProductsQuery(options = {}) {
    return useQuery({
        queryKey: ownerMembershipProductsQueryKey,
        queryFn: () => ownerMembershipProductsApi.index().then(response => response.data.data),
        ...options,
    });
}
