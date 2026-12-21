import {useMutation} from "@tanstack/react-query";
import useExitFlow from "@/hooks/useExitFlow";
import useReloadTrainerCenterData from "@/hooks/useReloadTrainerCenterData";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";
import trainerCentersApi from "@/lib/api/trainer/trainerCentersApi";
import {AUTH_GUARDS} from "@/lib/util/constants";

export default function useAddTrainerCenterMutation(nextHref, flowPath) {
    const exitFlow = useExitFlow(flowPath);
    const reloadTrainerCenterData = useReloadTrainerCenterData();
    const {hasCenter} = useTrainerCenterStatus();

    return useMutation({
        mutationFn: (params) => trainerCentersApi.storeCenterTrainer(params),
        onMutate: () => ({destination: hasCenter ? nextHref : AUTH_GUARDS.trainer.homePath}),
        onSuccess: async (response, params, onMutateResult) => {
            await reloadTrainerCenterData();
            exitFlow(onMutateResult.destination);
        },
    });
}
