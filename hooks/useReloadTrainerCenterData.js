import {useQueryClient} from "@tanstack/react-query";
import useAuth from "@/hooks/useAuth";
import {reloadTrainerCenterQueries} from "@/hooks/useTrainerHomeQuery";

export default function useReloadTrainerCenterData() {
    const queryClient = useQueryClient();
    const {refreshUser} = useAuth('trainer');

    return async () => {
        await refreshUser();
        await reloadTrainerCenterQueries(queryClient);
    };
}
