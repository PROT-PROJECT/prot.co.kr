import useLinkPreviewQuery from "@/hooks/useLinkPreviewQuery";
import trainerLinkPreviewsApi from "@/lib/api/trainer/trainerLinkPreviewsApi";

// 트레이너앱 외부 링크 미리보기 (GET /api/trainer/link-previews). 추가 PT 일지 링크 시트, 수업일지 작성과 수정의 첨부 자료, 수업일지 확인이 같은 캐시를 쓴다
// url: 미리볼 주소 (빈 글자면 부르지 않는다). 돌려주는 값은 useLinkPreviewQuery 와 같다
export default function useTrainerLinkPreviewQuery(url, {enabled = true} = {}) {
    return useLinkPreviewQuery({
        url,
        queryKey: ['trainer', 'link-previews', url],
        fetchPreview: (config) => trainerLinkPreviewsApi.show({url}, config),
        enabled,
    });
}
