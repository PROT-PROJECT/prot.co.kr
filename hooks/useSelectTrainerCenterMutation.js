import {useMutation, useQueryClient} from "@tanstack/react-query";
import useAuth from "@/hooks/useAuth";
import {reloadTrainerCenterQueries} from "@/hooks/useTrainerHomeQuery";
import {selectTrainerCenterMutationKey, useTrainerUserSync} from "@/components/trainer/TrainerUserSync";
import trainerCentersApi from "@/lib/api/trainer/trainerCentersApi";

export default function useSelectTrainerCenterMutation({onSelected}) {
    const queryClient = useQueryClient();
    const {updateUser} = useAuth('trainer');
    const {waitForSync, markSynced} = useTrainerUserSync();

    return useMutation({
        mutationKey: selectTrainerCenterMutationKey,
        mutationFn: (centerId) => waitForSync().then(() => trainerCentersApi.select(centerId)).then(response => response.data.data),
        onSuccess: (trainer) => {
            updateUser(trainer);
            markSynced();
            onSelected();
            return reloadTrainerCenterQueries(queryClient);
        },
    });
}
