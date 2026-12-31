import {useMutation, useQueryClient} from "@tanstack/react-query";
import useAuth from "@/hooks/useAuth";
import centerUsersApi from "@/lib/api/centerUsersApi";

/*
 * 회원 지금 센터 고르기 (POST /api/center-users). mutate 에 {center_id, agrees} 를 준다. 가입 흐름과 마이 헬스장 변경의 길찾기 시트 이 센터 선택하기, 마이 헬스장변경 시트의 선택하기가 같이 쓴다
 * agrees.third_party: 헬스장에 개인정보를 제공하는 동의 (CenterAgreementModal). 처음 연결하는 센터에 필요하다. 이미 연결된 센터만 나오는 마이 헬스장변경 시트는 주지 않는다
 * 그 센터의 명부 행을 잇거나 만들고 계정의 지금 센터(users.center_id)를 바꾼다. 없는 센터는 서버 문구를 axiosInstance 가 알림으로 띄운다
 * 지금 센터가 바뀌면 지금 센터를 따르는 회원 화면 데이터가 모두 달라진다. 저장된 내 정보는 응답 값(고른 센터)으로 바꾸고, 쿼리는 누구나 보는 센터 정보(['centers'])만 두고 무효화한다
 *   다음 요청부터 지금 센터 헤더(X-Center-Id)도 바뀐 내 정보의 센터로 간다 (axiosInstance)
 * onSuccess: 바꾼 뒤 할 일 (다음 화면으로 이동, 시트 닫기)
 */
export default function useSelectCenterMutation(onSuccess, requestConfig, mutationOptions) {
    const {updateUser} = useAuth();
    const queryClient = useQueryClient();

    return useMutation({
        ...mutationOptions,
        mutationFn: (params) => centerUsersApi.store(params, requestConfig),
        onSuccess: (response) => {
            updateUser(response.data.data.user);
            queryClient.invalidateQueries({predicate: query => query.queryKey[0] !== 'centers'});
            onSuccess(response.data.data);
        },
    });
}
