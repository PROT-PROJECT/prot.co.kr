import {useSearchParams} from "next/navigation";
import useCenterQuery from "@/hooks/useCenterQuery";

export default function useMapCenterQuery() {
    const centerId = useSearchParams().get('center_id');
    const centerQuery = useCenterQuery(centerId, {enabled: Boolean(centerId)});

    return {centerId, centerQuery};
}
