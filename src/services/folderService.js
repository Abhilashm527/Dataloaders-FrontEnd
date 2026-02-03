import apiClient from './apiClient';

const FOLDER_ENDPOINT = '/folder';

class FolderService {
  /**
   * Get root level folders
   */
  async getRootFolders() {
    try {
      console.log('Fetching root folders...');
      const response = await apiClient.get(`${FOLDER_ENDPOINT}?root=true`);
      console.log('Root folders response:', response);
      return response.data.data || [];
    } catch (error) {
      console.error('Error in getRootFolders:', error);
      throw error;
    }
  }

  /**
   * Get folder by ID with its children
   * @param {string} folderId 
   */
  async getFolderById(folderId) {
    try {
      console.log('Fetching folder by ID:', folderId);
      const response = await apiClient.get(`${FOLDER_ENDPOINT}/${folderId}`);
      console.log('Folder by ID response:', response);
      return response.data.data;
    } catch (error) {
      console.error('Error in getFolderById:', error);
      throw error;
    }
  }

  /**
   * Create a new folder or request
   * @param {object} itemData 
   */
  async createItem(itemData) {
    try {
      console.log('Creating item with data:', itemData);
      const response = await apiClient.post(FOLDER_ENDPOINT, itemData);
      console.log('Create item response:', response);
      return response.data.data;
    } catch (error) {
      console.error('Error in createItem:', error);
      console.error('Error response:', error.response);
      throw error;
    }
  }

  /**
   * Update an existing folder or request
   * @param {string} itemId 
   * @param {object} itemData 
   */
  async updateItem(itemId, itemData) {
    try {
      console.log('Updating item:', itemId, itemData);
      const response = await apiClient.put(`${FOLDER_ENDPOINT}/${itemId}`, itemData);
      console.log('Update item response:', response);
      return response.data.data;
    } catch (error) {
      console.error('Error in updateItem:', error);
      throw error;
    }
  }

  /**
   * Delete a folder and all its children
   * @param {string} itemId 
   */
  async deleteItem(itemId) {
    try {
      console.log('Deleting item:', itemId);
      const response = await apiClient.delete(`${FOLDER_ENDPOINT}/${itemId}`);
      console.log('Delete item response:', response);
      return response.data;
    } catch (error) {
      console.error('Error in deleteItem:', error);
      throw error;
    }
  }

  /**
   * Create a new folder
   * @param {string} name 
   * @param {string} parentId 
   */
  async createFolder(name, parentId = null) {
    console.log('Creating folder:', name, 'parentId:', parentId);
    const folderData = {
      name,
      type: 'folder',
      itemType: 'FOLDER',
      parentId
    };
    return this.createItem(folderData);
  }

  /**
   * Create a new request
   * @param {string} name 
   * @param {string} method 
   * @param {string} parentId 
   */
  async createRequest(name, method = 'GET', parentId = null) {
    console.log('Creating request:', name, 'method:', method, 'parentId:', parentId);
    const requestData = {
      name,
      type: 'request',
      itemType: 'REQUEST',
      parentId,
      folderMeta: {
        method,
        url: '',
        headers: [],
        body: ''
      }
    };
    return this.createItem(requestData);
  }

  /**
   * Move item to a different folder
   * @param {string} itemId 
   * @param {string} newParentId 
   * @param {object} itemData 
   */
  async moveItem(itemId, newParentId, itemData) {
    console.log('Moving item:', itemId, 'to parent:', newParentId);
    const updatedData = {
      ...itemData,
      parentId: newParentId
    };
    return this.updateItem(itemId, updatedData);
  }
}

export default new FolderService();