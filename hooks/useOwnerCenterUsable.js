import {useState} from "react";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";

export default function useOwnerCenterUsable() {
    const {data: center, isError} = useOwnerCenterQuery();
    const [lastUsable, setLastUsable] = useState(null);

    let currentUsable = null;
    if (center !== undefined) currentUsable = center.is_usable === 1;
    else if (isError) currentUsable = true;

    if (currentUsable !== null && currentUsable !== lastUsable) setLastUsable(currentUsable);

    return currentUsable ?? lastUsable;
}
