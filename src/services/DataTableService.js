import axios from 'axios';
import apiClient from './apiClient';

const dataTableApiClient = axios.create({
    baseURL: "http://localhost:8888/api",
    timeout: 30000,
    headers: {
        'Content-Type': 'application/json',
    },
});

const DataTableService = {
    /**
     * Create a new data table
     * @param {Object} data - The data table configuration
     * @returns {Promise<Object>} The created data table
     */
    createDataTable: async (data) => {
        const response = await dataTableApiClient.post('datatables/tables', data);
        return response.data;
    },

    /**
     * Get data table by ID (Schema) from Schema Service (port 8888)
     * @param {string} id - The data table ID
     * @returns {Promise<Object>} The data table details
     */
    getDataTableById: async (id) => {
        const response = await dataTableApiClient.get(`datatables/tables/${id}`);
        return response.data;
    },

    /**
     * Create a mapping between DataTable and Application (port 8083)
     * @param {Object} mappingData - { datatableId, applicationId }
     * @returns {Promise<Object>} The created mapping
     */
    createDataTableMapping: async (mappingData) => {
        const response = await apiClient.post('/dataloader/datatable', mappingData);
        return response.data;
    },

    /**
     * Get mapping for a specific datatable (port 8083)
     * @param {string} datatableId - The data table ID
     * @returns {Promise<Object>} The mapping details
     */
    getDataTableMappingById: async (datatableId) => {
        const response = await apiClient.get(`/dataloader/datatable/${datatableId}`);
        return response.data;
    },

    /**
     * Get all datatables for an application (port 8083)
     * @param {string} applicationId - The application ID
     * @returns {Promise<Array>} List of datatable mappings
     */
    getDataTablesByApplicationId: async (applicationId) => {
        const response = await apiClient.get(`/dataloader/datatable/${applicationId}`);
        return response.data;
    },

    /**
      * Delete data table by ID
      * @param {string} id - The data table ID
      * @returns {Promise<Object>} The response
      */
    deleteDataTable: async (id) => {
        const response = await dataTableApiClient.delete(`datatables/tables/${id}`);
        return response.data;
    },

    /**
     * Update data table (schema and data)
     * @param {string} id - The data table ID
     * @param {Object} data - The updated data table configuration
     * @returns {Promise<Object>} The updated data table
     */
    updateDataTable: async (id, data) => {
        const response = await dataTableApiClient.put(`datatables/tables/${id}`, data);
        return response.data;
    },

    /**
     * Get records for a specific data table with pagination and sorting
     * @param {string} tableId - The data table ID
     * @param {Object} params - { page, size, sortBy, sortDir }
     * @returns {Promise<Object>} Paginated records
     */
    getDataTableRecords: async (tableId, params = {}) => {
        const { page = 0, size = 10, sortBy = '', sortDir = 'asc', searchTerm = '' } = params;

        const queryParamsObj = {
            page: page.toString(),
            size: size.toString(),
            sortBy,
            sortDir
        };

        let url = `datatables/tables/${tableId}/records`;

        if (searchTerm) {
            url = `datatables/tables/${tableId}/search/text`;
            queryParamsObj.query = searchTerm;
        }

        const queryParams = new URLSearchParams(queryParamsObj).toString();
        const response = await dataTableApiClient.get(`${url}?${queryParams}`);
        return response.data;
    },

    /**
     * Add records to a specific data table
     * @param {string} tableId - The data table ID
     * @param {Array<Object>} records - Array of records to add
     * @returns {Promise<Object>} The response
     */
    addTableRecords: async (tableId, records) => {
        const response = await dataTableApiClient.post(`datatables/tables/${tableId}/records`, records);
        return response.data;
    },

    /**
     * Get total record count for a specific data table
     * @param {string} tableId - The data table ID
     * @returns {Promise<Object>} { count: number }
     */
    getTableRecordCount: async (tableId) => {
        const response = await dataTableApiClient.get(`datatables/tables/${tableId}/count`);
        return response.data;
    },

    /**
     * Delete a specific record by ID
     * @param {string} recordId - The record ID
     * @returns {Promise<Object>} The response
     */
    deleteTableRecord: async (recordId) => {
        const response = await dataTableApiClient.delete(`datatables/records/${recordId}`);
        return response.data;
    }
};

export default DataTableService;
