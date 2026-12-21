import useLinkPreviewQuery from "@/hooks/useLinkPreviewQuery";
import trainerLinkPreviewsApi from "@/lib/api/trainer/trainerLinkPreviewsApi";

export default function useTrainerLinkPreviewQuery(url, {enabled = true} = {}) {
    return useLinkPreviewQuery({
        url,
        queryKey: ['trainer', 'link-previews', url],
        fetchPreview: (config) => trainerLinkPreviewsApi.show({url}, config),
        enabled,
    });
}
