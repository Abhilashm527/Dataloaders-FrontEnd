import apiClient from './apiClient';

class MappingService {

    /**
     * Get mappings for an item
     * @param {string} itemId 
     */
    async getMappingsByItemId(itemId) {
        try {
            console.log('Fetching mappings for item:', itemId);
            const response = await apiClient.get(`/dataloader/mappings/item/${itemId}`);
            console.log('Mappings response:', response);
            return response.data.data || [];
        } catch (error) {
            console.error('Error fetching mappings:', error);
            if (error.response?.status === 404) {
                return [];
            }
            throw error;
        }
    }

    /**
     * Get mappings for an application (legacy)
     * @param {string} applicationId 
     */
    async getMappings(applicationId) {
        return this.getMappingsByItemId(applicationId);
    }

    /**
     * Get mapping by ID
     * @param {string} mappingId 
     */
    async getMappingById(mappingId) {
        try {
            console.log('Fetching mapping by ID:', mappingId);
            const response = await apiClient.get(`/dataloader/mappings/${mappingId}`);
            console.log('Mapping details response:', response);
            return response.data.data;
        } catch (error) {
            console.error('Error fetching mapping details:', error);
            throw error;
        }
    }

    /**
     * Create a new mapping
     * @param {string} itemId 
     * @param {object} mappingData 
     */
    async createMapping(itemId, mappingData) {
        try {
            console.log('Creating mapping for item:', itemId, mappingData);

            const payload = {
                mappingName: mappingData.mappingName || mappingData.name,
                mappings: mappingData.mappings // Array of InputField objects
            };

            const response = await apiClient.post(`/dataloader/mappings/${itemId}`, payload);
            return response.data.data;
        } catch (error) {
            console.error('Error creating mapping:', error);
            throw error;
        }
    }

    /**
     * Update an existing mapping
     * @param {string} mappingId 
     * @param {object} mappingData 
     */
    async updateMapping(mappingId, mappingData) {
        try {
            console.log('Updating mapping:', mappingId, mappingData);

            const payload = {
                mappingName: mappingData.mappingName || mappingData.name,
                mappings: mappingData.mappings // Array of InputField objects
            };

            const response = await apiClient.put(`/dataloader/mappings/${mappingId}`, payload);
            return response.data.data;
        } catch (error) {
            console.error('Error updating mapping:', error);
            throw error;
        }
    }

    /**
     * Delete a mapping
     * @param {string} mappingId 
     */
    async deleteMapping(mappingId) {
        try {
            console.log('Deleting mapping:', mappingId);
            const response = await apiClient.delete(`/dataloader/mappings/${mappingId}`);
            return response.data;
        } catch (error) {
            console.error('Error deleting mapping:', error);
            throw error;
        }
    }
}

export default new MappingService();
