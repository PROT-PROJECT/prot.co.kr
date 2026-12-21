import {usePathname} from "next/navigation";
import {useMutation} from "@tanstack/react-query";
import useAuth from "@/hooks/useAuth";
import usersApi from "@/lib/api/usersApi";
import trainerAuthApi from "@/lib/api/trainer/trainerAuthApi";
import {getGuardByPathname} from "@/lib/util/utils";

const GUARD_ACCOUNT_API = {
    api: usersApi,
    trainer: trainerAuthApi,
};

export default function useLocationAgreement() {
    const guard = getGuardByPathname(usePathname());
    const {user, updateUser} = useAuth(guard);

    const agreeMutation = useMutation({
        mutationFn: () => GUARD_ACCOUNT_API[guard].agreeLocation(),
        onSuccess: (response) => updateUser(response.data.data),
    });

    return {isLocationAgreed: Boolean(user?.location_agreed_at), agreeMutation};
}
