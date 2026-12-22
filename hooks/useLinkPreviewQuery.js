import {useQuery} from "@tanstack/react-query";
import {toFallbackLinkPreview} from "@/lib/util/utils";

/*
 * 외부 링크 미리보기 (LinkPreviewCard 에 넘길 값). 트레이너앱은 주소로(GET /api/trainer/link-previews), 회원앱과 대표 웹은 수업으로(GET /api/lessons/{lesson}/link-preview, GET /api/owner/lessons/{lesson}/link-preview) 받는다
 * 같은 주소의 미리보기는 서버도 하루 동안 다시 읽지 않아서 화면에서도 오래 둔다
 * 받지 못해도 링크는 그대로 쓸 수 있어서 앱 오류 화면과 알림을 띄우지 않고(skipErrorPage, skipAlert) 도메인만 있는 미리보기로 둔다
 * 돌려주는 값
 *   preview: 받는 동안은 undefined. 앱 기본값(keepPreviousData)으로 받는 동안 남는 이전 주소의 미리보기(isPlaceholderData)도 받는 중으로 본다
 *   isRejectedUrl: 서버가 주소 형식을 거절했는지 (422. 수업일지에 저장할 때도 같은 기준으로 거절한다)
 * url: 미리볼 주소 (빈 글자면 부르지 않는다), queryKey: 쿼리 키 (주소가 바뀌면 키도 바뀌게 주소를 넣는다), fetchPreview: 요청 설정(config)을 받아 미리보기 요청을 보내는 함수
 * 트레이너앱은 useTrainerLinkPreviewQuery 로 부른다
 */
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
