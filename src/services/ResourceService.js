import apiClient from './apiClient';

class ResourceService {

    /**
     * Get resources for an application
     * @param {string} applicationId 
     */
    async getResources(applicationId) {
        try {
            console.log('Fetching resources for application:', applicationId);
            const response = await apiClient.get(`/dataloader/resource/item/${applicationId}`);
            console.log('Resources response:', response);
            return response.data.data || [];
        } catch (error) {
            console.error('Error fetching resources:', error);
            if (error.response?.status === 404) {
                return [];
            }
            throw error;
        }
    }

    /**
     * Get resource by ID
     * @param {string} resourceId 
     */
    async getResourceById(resourceId) {
        try {
            console.log('Fetching resource by ID:', resourceId);
            const response = await apiClient.get(`/dataloader/resource/${resourceId}`);
            console.log('Resource details response:', response);
            return response.data.data;
        } catch (error) {
            console.error('Error fetching resource details:', error);
            throw error;
        }
    }

    /**
     * Create a new resource
     * @param {string} applicationId 
     * @param {object} resourceData 
     */
    async createResource(applicationId, resourceData) {
        try {
            console.log('Creating resource:', resourceData);

            // Transform payload to match user's requirement
            const payload = {
                resourceType: resourceData.type,
                resourceName: resourceData.name,
                description: resourceData.description,
                configuration: resourceData.configuration
            };

            // Include applicationId in the URL path
            const response = await apiClient.post(`/dataloader/resource/${applicationId}`, payload);

            // Check for duplicate resource error (226 IM_USED)
            if (response.status === 226 || response.data?.code === 226) {
                const error = new Error(response.data?.message || 'A Resource with this data already exists');
                error.response = response;
                error.isDuplicate = true;
                throw error;
            }

            return response.data.data;
        } catch (error) {
            console.error('Error creating resource:', error);
            // Re-throw with additional context if it's a duplicate
            if (error.response?.status === 226 || error.response?.data?.code === 226) {
                const duplicateError = new Error(error.response.data?.message || 'A Resource with this data already exists');
                duplicateError.isDuplicate = true;
                throw duplicateError;
            }
            throw error;
        }
    }

    /**
     * Update an existing resource
     * @param {string} resourceId 
     * @param {object} resourceData 
     */
    async updateResource(resourceId, resourceData) {
        try {
            console.log('Updating resource:', resourceId, resourceData);

            // Transform payload to match user's requirement
            const payload = {
                resourceType: resourceData.type,
                resourceName: resourceData.name,
                description: resourceData.description,
                configuration: resourceData.configuration
            };

            const response = await apiClient.put(`/dataloader/resource/${resourceId}`, payload);
            return response.data.data;
        } catch (error) {
            console.error('Error updating resource:', error);
            throw error;
        }
    }

    /**
     * Delete a resource
     * @param {string} resourceId 
     */
    async deleteResource(resourceId) {
        try {
            console.log('Deleting resource:', resourceId);
            const response = await apiClient.delete(`/dataloader/resource/${resourceId}`);
            return response.data;
        } catch (error) {
            console.error('Error deleting resource:', error);
            throw error;
        }
    }

    /**
     * Get all available resource types
     */
    async getResourceTypes() {
        try {
            console.log('Fetching resource types');
            const response = await apiClient.get('/dataloader/resource-types');
            console.log('Resource types response:', response);
            return response.data.data || [];
        } catch (error) {
            console.error('Error fetching resource types:', error);
            throw error;
        }
    }

    /**
     * Get resource type details by ID
     * @param {string} id 
     */
    async getResourceTypeById(id) {
        try {
            console.log('Fetching resource type by ID:', id);
            const response = await apiClient.get(`/dataloader/resource-types/${id}`);
            console.log('Resource type details response:', response);
            return response.data.data;
        } catch (error) {
            console.error('Error fetching resource type details:', error);
            throw error;
        }
    }
}

export default new ResourceService();
