import {useRouter} from "next/navigation";
import {isPathUnder} from "@/lib/util/utils";

export default function useExitFlow(flowPath) {
    const router = useRouter();

    const isFlowEntry = (entry) => entry.url !== null && isPathUnder(new URL(entry.url).pathname, flowPath);

    const toPathWithSearch = (url) => {
        const parsedUrl = new URL(url, window.location.origin);
        return `${parsedUrl.pathname}${parsedUrl.search}`;
    };

    return (destination) => {
        const navigation = window.navigation;
        const currentIndex = navigation ? navigation.currentEntry.index : -1;

        if (currentIndex < 0) {
            router.replace(destination);
            return;
        }

        const entries = navigation.entries();
        let firstFlowIndex = currentIndex;
        while (firstFlowIndex > 0 && isFlowEntry(entries[firstFlowIndex - 1])) firstFlowIndex -= 1;

        const entryBeforeFlow = entries[firstFlowIndex - 1];
        const isEntryBeforeDestination = entryBeforeFlow !== undefined && entryBeforeFlow.url !== null
            && toPathWithSearch(entryBeforeFlow.url) === toPathWithSearch(destination);

        if (isEntryBeforeDestination) {
            window.history.go(firstFlowIndex - 1 - currentIndex);
            return;
        }

        if (firstFlowIndex === currentIndex || !entries[firstFlowIndex].sameDocument) {
            router.replace(destination);
            return;
        }

        window.addEventListener('popstate', () => router.replace(destination), {once: true});
        window.history.go(firstFlowIndex - currentIndex);
    };
}
