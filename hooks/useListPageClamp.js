import {useEffect} from "react";

export default function useListPageClamp({listQuery, page, setForm}) {
    const isPageOutOfRange = listQuery.isSuccess && listQuery.data.data.length === 0 && page > listQuery.data.meta.last_page;

    useEffect(() => {
        if (isPageOutOfRange && !listQuery.isPlaceholderData) setForm({page: listQuery.data.meta.last_page});
    }, [isPageOutOfRange, listQuery.isPlaceholderData, listQuery.data, setForm]);

    return isPageOutOfRange;
}
