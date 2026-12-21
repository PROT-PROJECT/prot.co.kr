import {useQuery} from "@tanstack/react-query";
import useServerQueryData from "@/hooks/useServerQueryData";
import {noticeSources} from "@/lib/api/noticeSources";

export default function useNoticesQuery(params, config = {}, source = noticeSources.user, enabled = true, serverQuery = null) {
    const queryKey = [...source.queryKey, params];
    useServerQueryData(queryKey, serverQuery);

    return useQuery({
        queryKey,
        queryFn: () => source.api.index(params, config).then(response => response.data),
        enabled,
    });
}
