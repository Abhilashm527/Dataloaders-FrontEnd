// src/services/EnvironmentService.js
import apiClient from './apiClient';

const ENV_ENDPOINT = '/environment';

class EnvironmentService {
  /**
   * Get all environments
   */
  async getAllEnvironments() {
    try {
      console.log('Fetching all environments...');
      const response = await apiClient.get(ENV_ENDPOINT);
      console.log('All environments response:', response);
      return response.data.data || [];
    } catch (error) {
      console.error('Error in getAllEnvironments:', error);
      // Return empty array instead of throwing for 404
      if (error.response?.status === 404) {
        return [];
      }
      throw error;
    }
  }

  /**
   * Get environment by ID
   * @param {string} environmentId 
   */
  async getEnvironmentById(environmentId) {
    try {
      console.log('Fetching environment by ID:', environmentId);
      const response = await apiClient.get(`${ENV_ENDPOINT}/${environmentId}`);
      console.log('Environment by ID response:', response);
      return response.data.data;
    } catch (error) {
      console.error('Error in getEnvironmentById:', error);
      throw error;
    }
  }

  /**
   * Create a new environment
   * @param {object} environmentData 
   */
  async createEnvironment(environmentData) {
    try {
      console.log('Creating environment with data:', environmentData);
      const response = await apiClient.post(ENV_ENDPOINT, environmentData);
      console.log('Create environment response:', response);
      return response.data.data;
    } catch (error) {
      console.error('Error in createEnvironment:', error);
      console.error('Error response:', error.response);
      throw error;
    }
  }

  /**
   * Update an existing environment
   * @param {string} environmentId 
   * @param {object} environmentData 
   */
  async updateEnvironment(environmentId, environmentData) {
    try {
      console.log('Updating environment:', environmentId, environmentData);
      const response = await apiClient.put(`${ENV_ENDPOINT}/${environmentId}`, environmentData);
      console.log('Update environment response:', response);
      return response.data.data;
    } catch (error) {
      console.error('Error in updateEnvironment:', error);
      throw error;
    }
  }

  /**
   * Delete an environment
   * @param {string} environmentId 
   */
  async deleteEnvironment(environmentId) {
    try {
      console.log('Deleting environment:', environmentId);
      const response = await apiClient.delete(`${ENV_ENDPOINT}/${environmentId}`);
      console.log('Delete environment response:', response);
      return response.data;
    } catch (error) {
      console.error('Error in deleteEnvironment:', error);
      throw error;
    }
  }

  /**
   * Bulk reorder environments
   * @param {array} environments 
   */
  async bulkReorderEnvironments(environments) {
    try {
      console.log('Reordering environments:', environments);
      const response = await apiClient.post(`${ENV_ENDPOINT}/reorder`, environments);
      console.log('Reorder environments response:', response);
      return response.data.data;
    } catch (error) {
      console.error('Error in bulkReorderEnvironments:', error);
      throw error;
    }
  }

  // ==================== VARIABLES ====================

  /**
   * Get all variables for an environment
   * @param {string} environmentId 
   */
  async getVariablesByEnvironment(environmentId) {
    try {
      console.log('Fetching variables for environment:', environmentId);
      const response = await apiClient.get(`${ENV_ENDPOINT}/${environmentId}/variables`, {
        // Custom config to suppress error notifications
        suppressErrorNotification: true,
        validateStatus: function (status) {
          // Consider 404 as a valid response - don't trigger error handling
          return status >= 200 && status < 300 || status === 404;
        }
      });
      
      // If 404, return empty array
      if (response.status === 404) {
        console.log('No variables found for environment:', environmentId);
        return [];
      }
      
      console.log('Variables response:', response);
      return response.data.data || [];
    } catch (error) {
      // Always return empty array - never throw for variables endpoint
      console.log('Error fetching variables:', environmentId, error.message);
      return [];
    }
  }

  /**
   * Get a specific variable
   * @param {string} environmentId 
   * @param {string} variableId 
   */
  async getVariable(environmentId, variableId) {
    try {
      console.log('Fetching variable:', variableId, 'from environment:', environmentId);
      const response = await apiClient.get(`${ENV_ENDPOINT}/${environmentId}/variables/${variableId}`);
      console.log('Variable response:', response);
      return response.data.data;
    } catch (error) {
      console.error('Error in getVariable:', error);
      throw error;
    }
  }

  /**
   * Create a new variable
   * @param {string} environmentId 
   * @param {object} variableData 
   */
  async createVariable(environmentId, variableData) {
    try {
      console.log('Creating variable for environment:', environmentId, variableData);
      
      // Map UI types to API types if needed
      const apiData = {
        key: variableData.key,
        value: variableData.value,
        type: variableData.type === 'text' ? 'string' : variableData.type,
        version: variableData.version || '1.0',
        description: variableData.description || ''
      };
      
      const response = await apiClient.post(`${ENV_ENDPOINT}/${environmentId}/variables`, apiData);
      console.log('Create variable response:', response);
      return response.data.data;
    } catch (error) {
      console.error('Error in createVariable:', error);
      console.error('Error response:', error.response);
      throw error;
    }
  }

  /**
   * Update an existing variable
   * @param {string} environmentId 
   * @param {string} variableId 
   * @param {object} variableData 
   */
  /**
 * Update an existing variable
 * @param {string} variableId - The variable ID
 * @param {object} variableData - The variable data
 */
async updateVariable(variableId, variableData) {
  try {
    // Extract environmentId from variableData
    const environmentId = variableData.environmentId;
    
    if (!environmentId) {
      console.error('Missing environmentId in variableData:', variableData);
      throw new Error('Environment ID is required to update variable');
    }
    
    console.log('Updating variable:', variableId, 'in environment:', environmentId, variableData);
    
    const apiData = {
      key: variableData.key,
      value: variableData.value,
      type: variableData.type === 'text' ? 'string' : variableData.type,
      version: variableData.version || '1.0',
      description: variableData.description || ''
    };
    
    const response = await apiClient.put(
      `${ENV_ENDPOINT}/${environmentId}/variables/${variableId}`,
      apiData
    );
    console.log('Update variable response:', response);
    return response.data.data;
  } catch (error) {
    console.error('Error in updateVariable:', error);
    throw error;
  }
}

  /**
   * Delete a variable
   * @param {string} environmentId 
   * @param {string} variableId 
   */
  async deleteVariable(environmentId, variableId) {
    try {
      console.log('Deleting variable:', variableId, 'from environment:', environmentId);
      const response = await apiClient.delete(
        `${ENV_ENDPOINT}/${environmentId}/variables/${variableId}`
      );
      console.log('Delete variable response:', response);
      return response.data;
    } catch (error) {
      console.error('Error in deleteVariable:', error);
      throw error;
    }
  }
}

export default new EnvironmentService();