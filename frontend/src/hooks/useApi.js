import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api';

/**
 * Reusable hook to fetch data.
 * @param {string} queryKey - Unique key for caching e.g., ['users', id]
 * @param {string} url - API endpoint
 * @param {object} options - React Query options
 */
export function useFetchData(queryKey, url, options = {}) {
    return useQuery({
        queryKey,
        queryFn: async () => {
            const { data } = await api.get(url);
            return data;
        },
        ...options,
    });
}

/**
 * Reusable hook to post data.
 * @param {string} url - API endpoint
 * @param {Array} invalidateKeys - Array of query keys to invalidate on success
 */
export function useCreateData(url, invalidateKeys = []) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (newData) => {
            const { data } = await api.post(url, newData);
            return data;
        },
        onSuccess: () => {
            invalidateKeys.forEach(key => {
                queryClient.invalidateQueries({ queryKey: Array.isArray(key) ? key : [key] });
            });
        }
    });
}

/**
 * Reusable hook to update data.
 * @param {string} urlFn - Function returning endpoint with ID, e.g. (id) => `/api/users/${id}/`
 * @param {Array} invalidateKeys - Array of query keys to invalidate on success
 */
export function useUpdateData(urlFn, invalidateKeys = []) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, ...updateData }) => {
            const { data } = await api.patch(urlFn(id), updateData);
            return data; // Returns the updated object from the backend
        },
        onSuccess: (updatedData) => {
            // 1. Optimistically update the cache for instant UI feedback without waiting for refetch
            invalidateKeys.forEach(key => {
                const queryKey = Array.isArray(key) ? key : [key];
                queryClient.setQueryData(queryKey, (oldData) => {
                    if (!oldData) return oldData;
                    if (Array.isArray(oldData)) {
                        return oldData.map(item => item.id === updatedData.id ? { ...item, ...updatedData } : item);
                    }
                    if (oldData.results && Array.isArray(oldData.results)) { // Django Pagination support
                        return {
                            ...oldData,
                            results: oldData.results.map(item => item.id === updatedData.id ? { ...item, ...updatedData } : item)
                        };
                    }
                    if (oldData.id === updatedData.id) {
                        return { ...oldData, ...updatedData };
                    }
                    return oldData;
                });
            });
            // 2. Invalidate in the background to ensure perfect synchronization
            invalidateKeys.forEach(key => {
                queryClient.invalidateQueries({ queryKey: Array.isArray(key) ? key : [key] });
            });
        }
    });
}

/**
 * Reusable hook to delete data.
 * @param {string} urlFn - Function returning endpoint with ID
 * @param {Array} invalidateKeys - Array of query keys to invalidate on success
 */
export function useDeleteData(urlFn, invalidateKeys = []) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id) => {
            const { data } = await api.delete(urlFn(id));
            return data;
        },
        onSuccess: () => {
            invalidateKeys.forEach(key => {
                queryClient.invalidateQueries({ queryKey: Array.isArray(key) ? key : [key] });
            });
        }
    });
}
