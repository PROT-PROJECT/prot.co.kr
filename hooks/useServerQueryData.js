import {useState} from "react";
import {useQueryClient} from "@tanstack/react-query";

export default function useServerQueryData(queryKey, serverQuery) {
    const queryClient = useQueryClient();

    useState(() => {
        if (serverQuery === null || queryClient.getQueryState(queryKey) !== undefined) return;
        queryClient.setQueryData(queryKey, serverQuery.data, {updatedAt: serverQuery.fetchedAt});
    });
}
