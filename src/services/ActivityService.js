import apiClient from './apiClient';

class ActivityService {

    /**
     * Get recent activities
     * @returns {Promise<Array>} List of recent activities
     */
    async getRecentActivities() {
        try {
            console.log('Fetching recent activities');
            const response = await apiClient.get('/activities/recent');
            console.log('Recent activities response:', response);
            return response.data || [];
        } catch (error) {
            console.error('Error fetching recent activities:', error);
            if (error.response?.status === 404) {
                return [];
            }
            throw error;
        }
    }

    /**
     * Format timestamp to relative time (e.g., "5 min ago")
     * @param {number} timestamp - Unix timestamp in seconds
     * @returns {string} Formatted relative time
     */
    formatRelativeTime(timestamp) {
        const now = Math.floor(Date.now() / 1000); // Current time in seconds
        const diffInSeconds = now - timestamp;

        if (diffInSeconds < 0) {
            return 'just now';
        }

        const intervals = {
            year: 31536000,
            month: 2592000,
            week: 604800,
            day: 86400,
            hour: 3600,
            min: 60,
            sec: 1
        };

        for (const [unit, secondsInUnit] of Object.entries(intervals)) {
            const interval = Math.floor(diffInSeconds / secondsInUnit);

            if (interval >= 1) {
                return `${interval} ${unit}${interval > 1 && unit !== 'min' && unit !== 'sec' ? 's' : ''} ago`;
            }
        }

        return 'just now';
    }

    /**
     * Get activity icon based on activity type and action
     * @param {string} activityType - Type of activity (DATAFLOW, RESOURCE, etc.)
     * @param {string} action - Action performed (CREATED, PUBLISHED, etc.)
     * @returns {object} Icon configuration with name and color
     */
    getActivityIcon(activityType, action) {
        const iconMap = {
            DATAFLOW: {
                DRAFT_CREATED: { icon: 'FileAddOutlined', color: '#1890ff' },
                PUBLISHED: { icon: 'CheckCircleOutlined', color: '#52c41a' },
                UPDATED: { icon: 'EditOutlined', color: '#faad14' },
                DELETED: { icon: 'DeleteOutlined', color: '#ff4d4f' }
            },
            RESOURCE: {
                CREATED: { icon: 'PlusCircleOutlined', color: '#1890ff' },
                UPDATED: { icon: 'EditOutlined', color: '#faad14' },
                DELETED: { icon: 'DeleteOutlined', color: '#ff4d4f' }
            },
            MAPPING: {
                CREATED: { icon: 'PlusCircleOutlined', color: '#1890ff' },
                UPDATED: { icon: 'EditOutlined', color: '#faad14' },
                DELETED: { icon: 'DeleteOutlined', color: '#ff4d4f' }
            }
        };

        return iconMap[activityType]?.[action] || { icon: 'InfoCircleOutlined', color: '#8c8c8c' };
    }

    /**
     * Format action text for display
     * @param {string} action - Action performed
     * @returns {string} Formatted action text
     */
    formatAction(action) {
        return action
            .toLowerCase()
            .split('_')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }
}

export default new ActivityService();
