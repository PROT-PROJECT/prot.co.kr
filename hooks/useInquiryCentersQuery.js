import {useQuery} from "@tanstack/react-query";
import inquiriesApi from "@/lib/api/inquiriesApi";

export default function useInquiryCentersQuery(location = null, options = {}) {
    return useQuery({
        queryKey: ['inquiries', 'centers', location],
        queryFn: () => inquiriesApi.centers(location === null ? {} : location).then(response => response.data.data),
        ...options,
    });
}
