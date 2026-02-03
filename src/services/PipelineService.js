// src/services/PipelineService.js
import apiClient from './apiClient';

const ITEM_ENDPOINT = '/dataloader/item';

class PipelineService {
  // ==================== APPLICATIONS (ROOT ITEMS) ====================

  /**
   * Get all root applications (items with root: true)
   */
  async getAllApplications() {
    try {
      console.log('Fetching all applications...');
      const response = await apiClient.get(ITEM_ENDPOINT);
      console.log('All items response:', response);

      // Filter for root items (applications)
      const applications = (response.data.data || []).filter(item => item.root === true);
      console.log('Filtered applications:', applications);

      return applications;
    } catch (error) {
      console.error('Error in getAllApplications:', error);
      if (error.response?.status === 404) {
        return [];
      }
      throw error;
    }
  }

  /**
   * Get application by ID
   * @param {string} applicationId 
   */
  async getApplicationById(applicationId) {
    try {
      console.log('Fetching application by ID:', applicationId);
      const response = await apiClient.get(`${ITEM_ENDPOINT}/${applicationId}`);
      console.log('Application by ID response:', response);
      return response.data.data;
    } catch (error) {
      console.error('Error in getApplicationById:', error);
      throw error;
    }
  }

  /**
   * Create a new application (root item)
   * @param {object} applicationData - { name, description }
   */
  async createApplication(applicationData) {
    try {
      console.log('Creating application with data:', applicationData);

      const payload = {
        name: applicationData.name,
        type: 'application',
        itemType: 'APPLICATIONS',
        active: true,
        deletable: true,
        root: true
      };

      const response = await apiClient.post(ITEM_ENDPOINT, payload);
      console.log('Create application response:', response);
      return response.data.data;
    } catch (error) {
      console.error('Error in createApplication:', error);
      throw error;
    }
  }

  /**
   * Update an existing application
   * @param {string} applicationId 
   * @param {object} applicationData - { name, description }
   */
  async updateApplication(applicationId, applicationData) {
    try {
      console.log('Updating application:', applicationId, applicationData);

      const payload = {
        name: applicationData.name
      };

      const response = await apiClient.put(`${ITEM_ENDPOINT}/${applicationId}`, payload);
      console.log('Update application response:', response);
      return response.data.data;
    } catch (error) {
      console.error('Error in updateApplication:', error);
      throw error;
    }
  }

  /**
   * Delete an application
   * @param {string} applicationId 
   */
  async deleteApplication(applicationId) {
    try {
      console.log('Deleting application:', applicationId);
      const response = await apiClient.delete(`${ITEM_ENDPOINT}/${applicationId}`);
      console.log('Delete application response:', response);
      return response.data;
    } catch (error) {
      console.error('Error in deleteApplication:', error);
      throw error;
    }
  }

  // ==================== CHILD ITEMS (FROM PARENT) ====================

  /**
   * Get item by ID with children
   * This returns the full item with its children array
   * @param {string} itemId 
   */
  async getItemWithChildren(itemId) {
    try {
      console.log('Fetching item with children:', itemId);
      const response = await apiClient.get(`${ITEM_ENDPOINT}/${itemId}`);
      console.log('Item with children response:', response);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching item with children:', error);
      throw error;
    }
  }

  /**
   * Create a new resource
   * @param {string} applicationId 
   * @param {object} resourceData - { name, type, description }
   */
  async createResource(applicationId, resourceData) {
    try {
      console.log('Creating resource for application:', applicationId, resourceData);

      const payload = {
        name: resourceData.name,
        type: resourceData.type || 'resource',
        itemType: 'RESOURCES',
        parentId: applicationId,
        active: true,
        deletable: true
      };

      const response = await apiClient.post(ITEM_ENDPOINT, payload);
      console.log('Create resource response:', response);
      return response.data.data;
    } catch (error) {
      console.error('Error in createResource:', error);
      throw error;
    }
  }

  /**
   * Create a new dataflow
   * @param {string} applicationId 
   * @param {object} dataflowData - { name, type, description }
   */
  async createDataflow(applicationId, dataflowData) {
    try {
      console.log('Creating dataflow for application:', applicationId, dataflowData);

      const payload = {
        name: dataflowData.name,
        type: dataflowData.type || 'dataflow',
        itemType: 'DATAFLOWS',
        parentId: applicationId,
        active: true,
        deletable: true
      };

      const response = await apiClient.post(ITEM_ENDPOINT, payload);
      console.log('Create dataflow response:', response);
      return response.data.data;
    } catch (error) {
      console.error('Error in createDataflow:', error);
      throw error;
    }
  }

  /**
   * Create a new mapping
   * @param {string} applicationId 
   * @param {object} mappingData - { name, type, description }
   */
  async createMapping(applicationId, mappingData) {
    try {
      console.log('Creating mapping for application:', applicationId, mappingData);

      const payload = {
        name: mappingData.name,
        type: mappingData.type || 'mapping',
        itemType: 'MAPPINGS',
        parentId: applicationId,
        active: true,
        deletable: true
      };

      const response = await apiClient.post(ITEM_ENDPOINT, payload);
      console.log('Create mapping response:', response);
      return response.data.data;
    } catch (error) {
      console.error('Error in createMapping:', error);
      throw error;
    }
  }

  /**
   * Update a child item (resource/dataflow/mapping)
   * @param {string} itemId 
   * @param {object} itemData - { name, parentId, etc }
   */
  async updateChildItem(itemId, itemData) {
    try {
      console.log('Updating item:', itemId, itemData);

      const payload = {
        name: itemData.name
      };

      if (itemData.parentId) {
        payload.parentId = itemData.parentId;
      }

      const response = await apiClient.put(`${ITEM_ENDPOINT}/${itemId}`, payload);
      console.log('Update item response:', response);
      return response.data.data;
    } catch (error) {
      console.error('Error in updateChildItem:', error);
      throw error;
    }
  }

  /**
   * Delete a child item (resource/dataflow/mapping)
   * @param {string} itemId 
   */
  async deleteChildItem(itemId) {
    try {
      console.log('Deleting item:', itemId);
      const response = await apiClient.delete(`${ITEM_ENDPOINT}/${itemId}`);
      console.log('Delete item response:', response);
      return response.data;
    } catch (error) {
      console.error('Error in deleteChildItem:', error);
      throw error;
    }
  }

  // ==================== HISTORY ====================

  /**
   * Get component history (placeholder - implement when backend supports it)
   * @param {string} componentId 
   */
  async getComponentHistory(componentId) {
    try {
      console.log('Fetching history for component:', componentId);

      // TODO: Implement when backend has history endpoint
      // For now, return empty array
      console.log('History endpoint not yet implemented');
      return [];
    } catch (error) {
      console.log('Error fetching component history:', componentId, error.message);
      return [];
    }
  }

  // ==================== HELPER METHODS ====================

  /**
   * Get child item by ID
   * @param {string} itemId 
   */
  async getItemById(itemId) {
    try {
      console.log('Fetching item by ID:', itemId);
      const response = await apiClient.get(`${ITEM_ENDPOINT}/${itemId}`);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching item by ID:', error);
      throw error;
    }
  }


}

export default new PipelineService();