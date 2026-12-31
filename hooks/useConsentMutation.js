import {useMutation} from "@tanstack/react-query";
import {showAlert} from "@/lib/util/dialog";
import {PROT_EMAIL, PROT_PHONE} from "@/lib/util/constants";

// 재동의, 동의 철회. 거절 문구(403, 422)와 연결 끊김은 axiosInstance 가 알리고, 아직 없는 경로(404)만 여기서 알린다
export default function useConsentMutation(mutationFn, onSuccess) {
    return useMutation({
        mutationFn,
        onSuccess,
        // 오프라인에서도 요청을 보내 실패를 알린다
        networkMode: 'always',
        onError: (error) => {
            if (error.response?.status !== 404) return;
            showAlert({title: '지금은 처리할 수 없어요', description: `잠시 뒤 다시 시도하거나 프로티 고객센터(${PROT_EMAIL}, ${PROT_PHONE})에 요청해 주세요.`});
        },
    });
}
