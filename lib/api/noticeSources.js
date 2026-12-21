import noticesApi from "@/lib/api/noticesApi";
import trainerNoticesApi from "@/lib/api/trainer/trainerNoticesApi";

export const noticeSources = {
    user: {queryKey: ['notices'], api: noticesApi, newsHref: '/news'},
    trainer: {queryKey: ['trainer', 'notices'], api: trainerNoticesApi, newsHref: '/trainer/news'},
};
