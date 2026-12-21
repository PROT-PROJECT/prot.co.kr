import {useEffect, useState} from "react";
import {useQuery} from "@tanstack/react-query";
import axiosInstance from "@/lib/util/axiosInstance";
import useQueryForm from "@/hooks/useQueryForm";
import useListPageClamp from "@/hooks/useListPageClamp";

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
