import {useQuery} from "@tanstack/react-query";
import useAuth from "@/hooks/useAuth";

export const adminMeQueryKey = ['/api/admin/admins', 'me'];

export default function useAdminMe() {
    const {refreshUser} = useAuth('admin');

    return useQuery({
        queryKey: adminMeQueryKey,
        queryFn: () => refreshUser(),
        staleTime: Infinity,
    });
}
