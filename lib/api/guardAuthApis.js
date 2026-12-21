import authApi from "@/lib/api/authApi";
import trainerAuthApi from "@/lib/api/trainer/trainerAuthApi";

export const GUARD_AUTH_API = {
    api: authApi,
    trainer: trainerAuthApi,
};
