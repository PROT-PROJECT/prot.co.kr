import {useEffect, useState} from "react";
import {useQuery} from "@tanstack/react-query";
import axiosInstance from "@/lib/util/axiosInstance";
import useQueryForm from "@/hooks/useQueryForm";
import useListPageClamp from "@/hooks/useListPageClamp";

/*
 * 관리자 목록(AdminIndex)의 조회 조건, 목록 쿼리, 행 고르기
 * 조회 조건(탭, 필터, 정렬, 검색어, 페이지)은 주소에 둬서 뒤로가기, 새로고침에도 남고 그대로 목록 API 에 넘긴다 (useQueryForm)
 * 목록 쿼리 키는 [목록 API 주소, 조회 조건] 이다. 등록, 수정, 삭제 뒤에는 [목록 API 주소] 로 무효화해서 목록, 탭 숫자, 상세를 같이 다시 받는다 (삭제는 지운 행의 상세만 빼고 받는다)
 * 조회 조건이 바뀌면 고른 행을 비운다. 다른 페이지나 다른 탭의 행이 고른 채로 남아 함께 처리되지 않게 한다
 * 새 목록을 받는 동안(isPlaceholderData, 레이아웃 QueryProvider 의 keepPreviousData)의 이전 행은 행 목록으로 보지 않아 고를 수 없다
 * 마지막 페이지의 마지막 행을 지워 그 페이지가 비면 마지막 페이지로 옮긴다 (useListPageClamp)
 */
export default function useAdminQuery(url, initialForm) {
    const {form, setForm, search, onWordChange, searchTerm} = useQueryForm({page: 1, ...initialForm});
    const [checkedIds, setSelectedIds] = useState([]);

    const listQuery = useQuery({
        queryKey: [url, form],
        queryFn: async () => {
            const response = await axiosInstance.get(url, {params: form});
            return response.data;
        },
    });

    const isPageOutOfRange = useListPageClamp({listQuery, page: form.page, setForm});

    const formKey = JSON.stringify(form);
    useEffect(() => {
        setSelectedIds(ids => (ids.length === 0 ? ids : []));
    }, [formKey]);

    const rows = listQuery.isSuccess && !listQuery.isPlaceholderData ? listQuery.data.data : [];
    // 목록을 다시 받아 표에서 없어진 행(활동 중 탭에서 정지한 회원 등)은 고른 행으로 보지 않는다. 보이지 않는 행이 일괄 처리에 섞이지 않게 한다
    const selectedIds = checkedIds.filter(id => rows.some(row => row.id === id));
    const isAllSelected = rows.length > 0 && rows.every(row => selectedIds.includes(row.id));

    const toggleAll = () => setSelectedIds(isAllSelected ? [] : rows.map(row => row.id));

    const toggle = id => setSelectedIds(ids => (ids.includes(id) ? ids.filter(selectedId => selectedId !== id) : [...ids, id]));

    return {
        form,
        setForm,
        search,
        onWordChange,
        searchTerm,
        listQuery,
        isPageOutOfRange,
        rows,
        selectedIds,
        setSelectedIds,
        isAllSelected,
        toggleAll,
        toggle,
    };
}
