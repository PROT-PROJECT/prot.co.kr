import {useQuery} from "@tanstack/react-query";
import {toFallbackLinkPreview} from "@/lib/util/utils";

export default function useLinkPreviewQuery({url, queryKey, fetchPreview, enabled = true}) {
    const previewQuery = useQuery({
        queryKey,
        queryFn: () => fetchPreview({skipErrorPage: true, skipAlert: true}).then(response => response.data.data),
        enabled: enabled && url !== '',
        staleTime: 60 * 60 * 1000,
    });

    const isRejectedUrl = previewQuery.isError && previewQuery.error.response?.status === 422;
    const isLoading = previewQuery.isPending || previewQuery.isPlaceholderData;
    const preview = isLoading ? undefined : previewQuery.isError ? toFallbackLinkPreview(url) : previewQuery.data;

    return {preview, isRejectedUrl};
}
