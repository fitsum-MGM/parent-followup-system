import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api';

/**
 * Custom hook to fetch data using React Query and our configured Axios API instances.
 * 
 * @param {Array|string} queryKey - The unique key for the query, usually an array (e.g., ['users', 'list'])
 * @param {string} endpoint - The API endpoint to fetch data from
 * @param {object} options - Optional React Query useQuery options
 * @returns {object} The standard useQuery result object (data, isLoading, error, etc.)
 */
export function useFetchData(queryKey, endpoint, options = {}) {
    return useQuery({
        queryKey: Array.isArray(queryKey) ? queryKey : [queryKey],
        queryFn: async () => {
            const response = await api.get(endpoint);
            return response.data;
        },
        staleTime: 5 * 60 * 1000,
        retry: 1,
        ...options,
    });
}

/**
 * Custom hook to create (POST) data using React Query and our configured Axios API instances.
 * 
 * @param {string} endpoint - The API endpoint to post data to
 * @param {Array|string} invalidateQueryKey - Optional query key to invalidate upon success
 * @param {object} options - Optional React Query useMutation options
 * @returns {object} The standard useMutation result object (mutate, isLoading, isSuccess, etc.)
 */
export function useCreateData(endpoint, invalidateQueryKey = null, options = {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (newData) => {
            const response = await api.post(endpoint, newData);
            return response.data;
        },
        onSuccess: () => {
            if (invalidateQueryKey) {
                const key = Array.isArray(invalidateQueryKey) ? invalidateQueryKey : [invalidateQueryKey];
                queryClient.invalidateQueries({ queryKey: key });
            }
        },
        ...options,
    });
}

/**
 * Custom hook to update (PATCH/PUT) data.
 */
export function useUpdateData(endpointFactory, invalidateQueryKey = null, options = {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, data, method = 'patch' }) => {
            const url = typeof endpointFactory === 'function' ? endpointFactory(id) : `${endpointFactory}${id}/`;
            const response = method.toLowerCase() === 'put'
                ? await api.put(url, data)
                : await api.patch(url, data);
            return response.data;
        },
        onSuccess: () => {
            if (invalidateQueryKey) {
                const key = Array.isArray(invalidateQueryKey) ? invalidateQueryKey : [invalidateQueryKey];
                queryClient.invalidateQueries({ queryKey: key });
            }
        },
        ...options,
    });
}

export function useDeleteData(endpointFactory, invalidateQueryKey = null, options = {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id) => {
            const url = typeof endpointFactory === 'function' ? endpointFactory(id) : `${endpointFactory}${id}/`;
            const response = await api.delete(url);
            return response.data;
        },
        onSuccess: () => {
            if (invalidateQueryKey) {
                const key = Array.isArray(invalidateQueryKey) ? invalidateQueryKey : [invalidateQueryKey];
                queryClient.invalidateQueries({ queryKey: key });
            }
        },
        ...options,
    });
}
