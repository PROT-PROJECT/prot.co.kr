import {useMutation} from "@tanstack/react-query";
import {useSelector} from "react-redux";
import useAuth from "@/hooks/useAuth";
import {GUARD_AUTH_API} from "@/lib/api/guardAuthApis";
import {GUARD_PUSH_TOKEN_API} from "@/lib/util/pushNotifications";

export default function useLogoutMutation(guard = 'api') {
    const {logout} = useAuth(guard);
    const pushToken = useSelector(state => state.app.pushToken);

    return useMutation({
        mutationFn: async () => {
            if (pushToken) await GUARD_PUSH_TOKEN_API[guard].destroy({token: pushToken});
            return GUARD_AUTH_API[guard].logout();
        },
        onSuccess: () => logout(),
    });
}
