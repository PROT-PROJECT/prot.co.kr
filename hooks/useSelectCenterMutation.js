import {useMutation, useQueryClient} from "@tanstack/react-query";
import useAuth from "@/hooks/useAuth";
import centerUsersApi from "@/lib/api/centerUsersApi";

export default function useSelectCenterMutation(onSuccess) {
    const {updateUser} = useAuth();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (params) => centerUsersApi.store(params),
        onSuccess: (response) => {
            updateUser(response.data.data.user);
            queryClient.invalidateQueries({predicate: query => query.queryKey[0] !== 'centers'});
            onSuccess();
        },
    });
}
