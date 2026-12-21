import useTrainerLessonsQuery from "@/hooks/useTrainerLessonsQuery";
import {formatDate} from "@/lib/util/utils";

export default function useTrainerTodayLessonsQuery(canLoadCenterData) {
    return useTrainerLessonsQuery({date: formatDate(new Date())}, canLoadCenterData);
}
