import {useEffect} from "react";

/*
 * 페이지 번호 목록(useQuery)에서 지금 페이지가 마지막 페이지보다 뒤라 비었으면 마지막 페이지로 옮긴다 (대표 웹 상담 신청, 회원 관리, 트레이너 관리, 공지·이벤트 목록)
 * 마지막 페이지의 마지막 행을 처리하거나 지운 뒤 다시 받은 페이지, 주소로 마지막보다 큰 페이지를 연 경우다
 * listQuery: 페이지 목록 쿼리 (응답 {data, meta}), page: 지금 페이지, setForm: useQueryForm 의 setForm
 * 돌려주는 값: 옮겨야 하는 페이지인지. 옮기는 동안 빈 목록 안내 대신 스켈레톤을 두는 데 쓴다
 */
export default function useListPageClamp({listQuery, page, setForm}) {
    const isPageOutOfRange = listQuery.isSuccess && listQuery.data.data.length === 0 && page > listQuery.data.meta.last_page;

    // 새 페이지를 받는 동안의 이전 페이지 값(isPlaceholderData)으로는 옮기지 않는다
    useEffect(() => {
        if (isPageOutOfRange && !listQuery.isPlaceholderData) setForm({page: listQuery.data.meta.last_page});
    }, [isPageOutOfRange, listQuery.isPlaceholderData, listQuery.data, setForm]);

    return isPageOutOfRange;
}
