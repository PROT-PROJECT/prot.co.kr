import axiosInstance from "@/lib/util/axiosInstance";

const clientErrorsApi = {
    store(params = {}){
        return axiosInstance.post('/api/client-errors', params);
    }
}

export default clientErrorsApi;