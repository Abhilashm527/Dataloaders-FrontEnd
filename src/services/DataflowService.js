import apiClient from './apiClient';

class DataflowService {

    /**
     * Get resources for a dataflow (uses Resources section ID)
     * @param {string} resourcesSectionId 
     */
    async getResources(resourcesSectionId) {
        try {
            console.log('Fetching resources for section:', resourcesSectionId);
            const response = await apiClient.get(`/dataloader/resource/item/${resourcesSectionId}`);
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
     * Get resource type configuration by name
     * @param {string} resourceTypeName 
     * @param {string} type - 'source' or 'target'
     */
    async getResourceTypeConfig(resourceTypeName, type = 'source') {
        try {
            console.log('Fetching resource type config:', resourceTypeName, type);
            const response = await apiClient.get(`/dataloader/resource-types/name/${resourceTypeName}?type=${type}`);
            console.log('Resource type config response:', response);
            return response.data.data;
        } catch (error) {
            console.error('Error fetching resource type config:', error);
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
     * Create a new dataflow (publish job)
     * @param {string} dataflowsSectionId 
     * @param {object} dataflowData 
     */
    async createDataflow(dataflowsSectionId, dataflowData) {
        try {
            const payload = {
                ...dataflowData,
                itemId: dataflowsSectionId
            };
            console.log('Publishing dataflow:', payload);
            const response = await apiClient.post('/dataloader/job/publish', payload);
            return response.data.data;
        } catch (error) {
            console.error('Error publishing dataflow:', error);
            throw error;
        }
    }

    /**
     * Update an existing dataflow job
     * @param {string} jobId 
     * @param {object} dataflowData 
     */
    async updateDataflow(jobId, dataflowData) {
        try {
            console.log('Updating dataflow:', jobId, dataflowData);
            const response = await apiClient.put(`/dataloader/job/${jobId}`, dataflowData);
            return response.data.data;
        } catch (error) {
            console.error('Error updating dataflow:', error);
            throw error;
        }
    }

    /**
     * Delete a dataflow (all versions)
     * @param {string} jobId 
     */
    async deleteDataflow(jobId) {
        try {
            console.log('Deleting dataflow (all versions):', jobId);
            const response = await apiClient.delete(`/dataloader/job/dataflow/${jobId}`);
            return response.data;
        } catch (error) {
            console.error('Error deleting dataflow:', error);
            throw error;
        }
    }

    /**
     * Get dataflows for an application
     * @param {string} applicationId - The application ID (itemId)
     */
    async getDataflows(applicationId) {
        try {
            console.log('Fetching dataflows for application:', applicationId);
            const response = await apiClient.get(`/dataloader/job/dataflow/${applicationId}`);
            console.log('Dataflows response:', response);
            return response.data.data || [];
        } catch (error) {
            console.error('Error fetching dataflows:', error);
            if (error.response?.status === 404) {
                return [];
            }
            throw error;
        }
    }

    /**
     * Get dataflow details by job ID
     * @param {string} jobId - The job ID from the dataflow list
     */
    async getDataflowByJobId(jobId) {
        try {
            console.log('Fetching dataflow details for job:', jobId);
            const response = await apiClient.get(`/dataloader/job/${jobId}`);
            console.log('Dataflow details response:', response);
            return response.data.data;
        } catch (error) {
            console.error('Error fetching dataflow details:', error);
            throw error;
        }
    }

    /**
     * Get all versions of a job by parent job ID
     * @param {string} parentJobId - The parent job ID to fetch all versions
     */
    async getJobVersions(parentJobId) {
        try {
            console.log('Fetching job versions for parent job:', parentJobId);
            const response = await apiClient.get(`/dataloader/job/parent/${parentJobId}`);
            console.log('Job versions response:', response);
            return response.data.data || [];
        } catch (error) {
            console.error('Error fetching job versions:', error);
            throw error;
        }
    }

    /**
     * Get a specific job by its jobId
     * @param {string} jobId - The specific job ID
     */
    async getJobById(jobId) {
        try {
            console.log('Fetching job by ID:', jobId);
            const response = await apiClient.get(`/dataloader/job/${jobId}`);
            console.log('Job details response:', response);
            return response.data.data;
        } catch (error) {
            console.error('Error fetching job by ID:', error);
            throw error;
        }
    }

    /**
     * Delete a specific job version by its jobId
     * @param {string} jobId - The specific job ID to delete
     */
    async deleteJobVersion(jobId) {
        try {
            console.log('Deleting job version:', jobId);
            const response = await apiClient.delete(`/dataloader/job/${jobId}`);
            console.log('Delete version response:', response);
            return response.data.data;
        } catch (error) {
            console.error('Error deleting job version:', error);
            throw error;
        }
    }

    /**
     * Deploy a job version
     * @param {object} deployData
     */
    async deployVersion(deployData) {
        try {
            console.log('Deploying version:', deployData);
            const response = await apiClient.post('/dataloader/deploy', deployData);

            // Handle 226 IM_USED or custom error codes in success response
            if (response.status === 226 || response.data?.code === 226) {
                const errorMessage = response.data?.message || 'A Deploy with this data already exists';
                throw new Error(errorMessage);
            }

            return response.data.data;
        } catch (error) {
            console.error('Error deploying version:', error);
            throw error;
        }
    }

    /**
     * Get deployment details by ID
     * @param {string} deployId 
     */
    async getDeploymentById(deployId) {
        try {
            console.log('Fetching deployment details:', deployId);
            const response = await apiClient.get(`/dataloader/deploy/${deployId}`);
            console.log('Deployment details response:', response);
            return response.data.data;
        } catch (error) {
            console.error('Error fetching deployment details:', error);
            throw error;
        }
    }

    /**
     * Get job configuration for a deployment
     * @param {string} jobId 
     */
    async getDeploymentJobConfig(jobId) {
        try {
            console.log('Fetching deployment job config:', jobId);
            const response = await apiClient.get(`/dataloader/deploy/job/${jobId}`);
            console.log('Deployment job config response:', response);
            return response.data.data;
        } catch (error) {
            console.error('Error fetching deployment job config:', error);
            throw error;
        }
    }

    /**
     * Get all deployments
     */
    async getAllDeployments() {
        try {
            console.log('Fetching all deployments');
            const response = await apiClient.get('/dataloader/deploy');
            // Check if response.data is the array directly or if it's wrapped in a data property
            if (Array.isArray(response.data)) {
                return response.data;
            }
            return response.data.data || [];
        } catch (error) {
            console.error('Error fetching all deployments:', error);
            throw error;
        }
    }

    /**
     * Get all deployments for a specific application
     * @param {string} applicationId 
     */
    async getDeploymentsByAppId(applicationId) {
        try {
            console.log('Fetching deployments for application:', applicationId);
            const response = await apiClient.get(`/dataloader/deploy/app/${applicationId}`);
            console.log('Application deployments response:', response);

            if (Array.isArray(response.data)) {
                return response.data;
            }
            return response.data.data || [];
        } catch (error) {
            console.error('Error fetching application deployments:', error);
            throw error;
        }
    }

    /**
     * Get running jobs for a specific application
     * @param {string} applicationId 
     */
    async getRunningJobsByAppId(applicationId) {
        try {
            console.log('Fetching running jobs for application:', applicationId);
            const response = await apiClient.get(`/dataloader/running/${applicationId}`);
            console.log('Running jobs response:', response);

            if (Array.isArray(response.data)) {
                return response.data;
            }
            return response.data.data || [];
        } catch (error) {
            console.error('Error fetching running jobs:', error);
            throw error;
        }
    }

    /**
     * Get run history for a specific application and date
     * @param {string} applicationId 
     * @param {string} date - Format: YYYY-MM-DD
     */
    async getRunHistoryByAppId(applicationId, date = null) {
        try {
            // Default to today if no date provided, as backend requires it
            const targetDate = date || new Date().toISOString().split('T')[0];

            console.log('Fetching run history for application:', applicationId, 'date:', targetDate);
            const url = `/dataloader/history/${applicationId}?date=${targetDate}`;

            const response = await apiClient.get(url);
            console.log('Run history response:', response);

            if (Array.isArray(response.data)) {
                return response.data;
            }
            return response.data.data || [];
        } catch (error) {
            console.error('Error fetching run history:', error);
            // Return empty array on error to prevent UI crash
            return [];
        }
    }
    /**
     * Get system health stats for a specific application within a date range
     * @param {string} applicationId 
     * @param {string} startDate - ISO String
     * @param {string} endDate - ISO String
     */
    async getSystemHealthStats(applicationId, startDate, endDate) {
        try {
            console.log('Fetching system health stats for application:', applicationId, 'range:', startDate, endDate);
            // Encode the dates to handle special characters like ':' and space
            const encodedStartDate = encodeURIComponent(startDate);
            const encodedEndDate = encodeURIComponent(endDate);
            const response = await apiClient.get(`/dataloader/statstab/${applicationId}?startDate=${encodedStartDate}&endDate=${encodedEndDate}`);
            console.log('System health stats response:', response);
            return response.data.data;
        } catch (error) {
            console.error('Error fetching system health stats:', error);
            throw error;
        }
    }
    /**
     * Run a job manually
     * @param {string} jobId 
     */
    async runJob(jobId) {
        try {
            console.log('Triggering run for job:', jobId);
            const response = await apiClient.get(`/dataloader/run/${jobId}`);
            console.log('Run job response:', response);
            return response.data;
        } catch (error) {
            console.error('Error triggering job run:', error);
            throw error;
        }
    }

    /**
     * Get job execution status by execution ID
     * @param {string|number} executionId 
     */
    async getJobExecutionStatus(executionId) {
        try {
            console.log('Fetching job execution status:', executionId);
            const response = await apiClient.get(`/dataloader/status/${executionId}`);
            console.log('Job execution status response:', response);
            return response.data;
        } catch (error) {
            console.error('Error fetching job execution status:', error);
            throw error;
        }
    }

    /**
     * Get job execution logs
     * @param {string|number} executionId 
     */
    async getJobLogs(executionId) {
        try {
            console.log('Fetching job logs:', executionId);
            const response = await apiClient.get(`/dataloader/logs/${executionId}`);
            console.log('Job logs response:', response);
            return response.data;
        } catch (error) {
            console.error('Error fetching job logs:', error);
            throw error;
        }
    }
    /**
     * Remove a job from schedule
     * @param {string} jobId 
     */
    async removeJobFromSchedule(jobId) {
        try {
            console.log('Removing job from schedule:', jobId);
            const response = await apiClient.delete(`/dataloader/remove/${jobId}`);
            console.log('Remove job from schedule response:', response);
            return response.data;
        } catch (error) {
            console.error('Error removing job from schedule:', error);
            throw error;
        }
    }
}

export default new DataflowService();
