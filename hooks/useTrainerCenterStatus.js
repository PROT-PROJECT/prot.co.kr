import {useTrainerUserSync} from "@/components/trainer/TrainerUserSync";
import useAuth from "@/hooks/useAuth";

export default function useTrainerCenterStatus() {
    const {user, isAuthenticated} = useAuth('trainer');
    const {isChecked, isRefreshing} = useTrainerUserSync();
    const hasCenter = isAuthenticated && user.center_id !== null;
    const isCenterChecked = isAuthenticated && isChecked;

    return {user, isChecked: isCenterChecked, hasCenter, canLoadCenterData: isCenterChecked && hasCenter && !isRefreshing};
}
