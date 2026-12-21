import {useRouter} from "next/navigation";
import {hasBackHistory} from "@/lib/util/utils";

export default function useGoBack(fallbackHref) {
    const router = useRouter();

    return () => {
        if (hasBackHistory()) {
            router.back();
            return;
        }
        if (fallbackHref) router.push(fallbackHref);
    };
}
