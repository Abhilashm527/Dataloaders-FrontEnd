import React, { useState, useEffect, useCallback } from 'react';
import { Layout, Modal, message, Typography, Spin, ConfigProvider, Button, Space, Tag, Drawer, Descriptions, Divider, Tooltip, Dropdown } from 'antd';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
    HomeOutlined,
    AppstoreOutlined,
    DatabaseOutlined,
    BranchesOutlined,
    NodeIndexOutlined,
    ThunderboltOutlined,
    CloseOutlined,
    ArrowLeftOutlined,
    SaveOutlined,
    PlusCircleOutlined,
    EditOutlined,
    FileTextOutlined,
    TableOutlined,
    SyncOutlined,
    DownloadOutlined,
    TeamOutlined,
    MoreOutlined,
    DeleteOutlined
} from '@ant-design/icons';
import Sidebar from '../Sidebar';
import AppHeader from '../AppHeader';
import ComponentPanel from './ComponentPanel';
import ContentPanel from './ContentPanel';
import { useSpace } from '../context/SpaceContext';
import PipelineService from '../../services/PipelineService';
import ResourceService from '../../services/ResourceService';
import MappingService from '../../services/MappingService';
import DataflowService from '../../services/DataflowService';
import ResourceCreationForm from './Resources/ResourceCreationForm';
import ResourceView from './Resources/ResourceView';
import MappingEditor from './Mappings/MappingEditor';
import ContextSidebar from './ContextSidebar';
import DataflowEditor from './Dataflows/DataflowEditor';
import DeployModal from './DeployModal';
import RunModal from './RunModal';
import ApplicationDashboard from './ApplicationDashboard';
import DataTableManager from '../DataTable/DataTableManager';
import ConfigurableTable from '../DataTable/ConfigurableTable';
import DataTableDesigner from '../DataTable/DataTableDesigner';
import DataTableService from '../../services/DataTableService';

const { Content } = Layout;
const { Text, Title } = Typography;



export default function ApplicationDetailPage() {
    const { applicationId } = useParams();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const { currentSpace, hasPermission } = useSpace();
    const [modal, contextHolder] = Modal.useModal();

    // Application state
    const [application, setApplication] = useState(null);
    const [loading, setLoading] = useState(false);

    // All children components (resources, dataflows, mappings combined)
    const [allChildren, setAllChildren] = useState([]);
    const [childrenLoading, setChildrenLoading] = useState(false);

    // Selected component
    const [selectedComponent, setSelectedComponent] = useState(null);

    // Content state
    const [contentData, setContentData] = useState([]);
    const [contentLoading, setContentLoading] = useState(false);

    // Resources state
    const [resources, setResources] = useState([]);
    const [loadingSection, setLoadingSection] = useState(null);
    const [editingResource, setEditingResource] = useState(null);
    const [isCreatingResource, setIsCreatingResource] = useState(false);
    const [isEditingResource, setIsEditingResource] = useState(false);
    const [resourceConfigs, setResourceConfigs] = useState({});
    const [resourceTypeIds, setResourceTypeIds] = useState({});

    // Mappings state
    const [editingMapping, setEditingMapping] = useState(null);
    const [isCreatingMapping, setIsCreatingMapping] = useState(false);
    const [isEditingMapping, setIsEditingMapping] = useState(false);

    // Dataflows state
    const [editingDataflow, setEditingDataflow] = useState(null);
    const [currentDataflowValues, setCurrentDataflowValues] = useState(null); // Track current form values
    const [hasDataflowChanges, setHasDataflowChanges] = useState(false); // Track if user has made changes
    const [isCreatingDataflow, setIsCreatingDataflow] = useState(false);
    const [isEditingDataflow, setIsEditingDataflow] = useState(false);
    const [dataflowKey, setDataflowKey] = useState(0); // Key to force remount
    const [viewingDataflow, setViewingDataflow] = useState(null);
    const [enrichedDataflow, setEnrichedDataflow] = useState(null);

    // Context sidebar state
    const [contextSidebarVisible, setContextSidebarVisible] = useState(false);

    // DataTable state
    const [editingDataTable, setEditingDataTable] = useState(null);
    const [isCreatingDataTable, setIsCreatingDataTable] = useState(false);
    const [isEditingDataTable, setIsEditingDataTable] = useState(false);
    const [dataTablesSectionId, setDataTablesSectionId] = useState(null);


    // Fetch names for viewing dataflow
    useEffect(() => {
        const enrichDataflow = async () => {
            if (!viewingDataflow) {
                setEnrichedDataflow(null);
                return;
            }

            // Start with existing data
            let enriched = { ...viewingDataflow };

            try {
                // Fetch Source Resource Name
                if (viewingDataflow.sourceConfig?.sourceId) {
                    try {
                        const source = await DataflowService.getResourceById(viewingDataflow.sourceConfig.sourceId);
                        enriched.sourceName = source?.resourceName || source?.name;
                    } catch (e) {
                        console.error('Failed to fetch source resource:', e);
                    }
                }

                // Fetch Target Resource Name
                if (viewingDataflow.targetConfig?.targetId) {
                    try {
                        const target = await DataflowService.getResourceById(viewingDataflow.targetConfig.targetId);
                        enriched.targetName = target?.resourceName || target?.name;
                    } catch (e) {
                        console.error('Failed to fetch target resource:', e);
                    }
                }

                // Fetch Mapping Name
                if (viewingDataflow.mappingId) {
                    try {
                        const mapping = await MappingService.getMappingById(viewingDataflow.mappingId);
                        enriched.mappingName = mapping?.mappingName;
                    } catch (e) {
                        console.error('Failed to fetch mapping:', e);
                    }
                }
            } catch (error) {
                console.error('Error enriching dataflow details:', error);
            }

            setEnrichedDataflow(enriched);
        };

        enrichDataflow();
    }, [viewingDataflow]);
    const [isLoadingVersion, setIsLoadingVersion] = useState(false); // Loading state for version selection

    // Deploy Modal state
    const [deployModalVisible, setDeployModalVisible] = useState(false);
    const [versionToDeploy, setVersionToDeploy] = useState(null);
    const [runModalVisible, setRunModalVisible] = useState(false);
    const [versionToRun, setVersionToRun] = useState(null);

    // Load application when component mounts
    useEffect(() => {
        if (applicationId && currentSpace?.id) {
            loadApplication();
            loadResourceTypes();
        }
    }, [applicationId, currentSpace?.id]);

    // Handle URL parameters for deep linking
    useEffect(() => {
        if (allChildren.length > 0) {
            const resourceId = searchParams.get('resource');
            const dataflowId = searchParams.get('dataflow');
            const mappingId = searchParams.get('mapping');

            if (resourceId) {
                const resourcesSection = allChildren.find(c => c.itemType === 'RESOURCES');
                if (resourcesSection) {
                    if (resourcesSection.children && resourcesSection.children.length > 0) {
                        const resource = resourcesSection.children.find(r => r.id === resourceId);
                        if (resource) {
                            handleSelectComponent(resource, false);
                        }
                    } else if (loadingSection !== 'RESOURCES' && !resourcesSection.children) {
                        loadResources(resourcesSection.id);
                    }
                }
            } else if (dataflowId) {
                const dataflowsSection = allChildren.find(c => c.itemType === 'DATAFLOWS');
                if (dataflowsSection) {
                    if (dataflowsSection.children && dataflowsSection.children.length > 0) {
                        const dataflow = dataflowsSection.children.find(d => d.jobId === dataflowId || d.id === dataflowId);
                        if (dataflow) {
                            handleSelectComponent(dataflow, false);
                        }
                    } else if (loadingSection !== 'DATAFLOWS' && !dataflowsSection.children) {
                        loadDataflows(dataflowsSection.id);
                    }
                }
            } else if (mappingId) {
                const mappingsSection = allChildren.find(c => c.itemType === 'MAPPINGS');
                if (mappingsSection) {
                    if (mappingsSection.children && mappingsSection.children.length > 0) {
                        const mapping = mappingsSection.children.find(m => m.id === mappingId);
                        if (mapping) {
                            handleSelectComponent(mapping, false);
                        }
                    } else if (loadingSection !== 'MAPPINGS' && !mappingsSection.children) {
                        loadMappings(mappingsSection.id);
                    }
                }
            }
        }
    }, [allChildren, searchParams, loadingSection]);

    // Load content when component is selected
    useEffect(() => {
        if (selectedComponent?.id) {
            loadContentData(selectedComponent.id);
        } else {
            setContentData([]);
        }
    }, [selectedComponent?.id, selectedComponent?.itemType]);



    const loadDataTableMappings = async (appId) => {
        try {
            const mappings = await DataTableService.getDataTablesByApplicationId(appId);
            // Ensure we handle the response data correctly (mappings might be in .data)
            const mappingsData = Array.isArray(mappings) ? mappings : (mappings.data || []);

            const mappedTables = mappingsData.map(m => ({
                id: m.datatableId,
                name: m.tableName || `Table ${m.datatableId.substring(0, 6)}`,
                itemType: 'DATATABLES',
                applicationId: m.applicationId,
                createdAt: m.createdAt,
                updatedAt: m.updatedAt,
                deletable: true
            }));

            setAllChildren(prev => {
                const hasDataTableSection = prev.find(c => ['DATATABLES', 'DATA_TABLE', 'DATATABLE', 'DataTable'].includes(c.itemType));

                if (hasDataTableSection) {
                    return prev.map(child => {
                        if (['DATATABLES', 'DATA_TABLE', 'DATATABLE', 'DataTable'].includes(child.itemType)) {
                            return { ...child, children: mappedTables };
                        }
                        return child;
                    });
                } else {
                    // Inject a virtual section if not present
                    return [...prev, {
                        id: 'section-datatables',
                        name: 'Data Tables',
                        itemType: 'DATATABLES',
                        children: mappedTables,
                        active: true
                    }];
                }
            });
        } catch (error) {
            console.error('Error loading datatable mappings:', error);
            // Non-blocking error
        }
    };

    const loadApplication = async () => {
        try {
            setLoading(true);
            const appData = await PipelineService.getItemWithChildren(applicationId);

            setApplication({
                ...appData,
                status: appData.active ? 'active' : 'inactive',
                description: appData.description || '',
                updatedAt: new Date(appData.createdAt * 1000).toISOString()
            });

            // Extract and map children
            let children = (appData.children || []).map(item => ({
                ...item,
                status: item.active ? 'active' : 'inactive',
                description: item.description || item.type,
                updatedAt: new Date(item.createdAt * 1000).toISOString()
            }));

            setAllChildren(children);

            // Also load datatable mappings from Port 8083 as requested
            // Use the DATATABLES section ID as the 'applicationId' for mappings
            const dataTablesSection = children.find(c => ['DATATABLES', 'DATA_TABLE', 'DATATABLE', 'DataTable'].includes(c.itemType));
            if (dataTablesSection?.id) {
                setDataTablesSectionId(dataTablesSection.id);
                await loadDataTableMappings(dataTablesSection.id);
            }

        } catch (error) {
            console.error('Error loading application:', error);
            message.error('Failed to load application');
            navigate('/applications');
        } finally {
            setLoading(false);
        }
    };

    const loadResourceTypes = async () => {
        try {
            const types = await ResourceService.getResourceTypes();
            const configs = {};
            const typeIds = {};

            types
                .filter(type => type.isActive)
                .forEach(type => {
                    const typeName = type.typeName || type.name;
                    if (typeName) {
                        configs[typeName] = { fields: [] };
                        typeIds[typeName] = type.id;
                    }
                });

            setResourceConfigs(configs);
            setResourceTypeIds(typeIds);
        } catch (error) {
            console.error('Error loading resource types:', error);
            message.error('Failed to load resource types');
        }
    };

    const handleResourceTypeChange = async (typeName) => {
        const typeId = resourceTypeIds[typeName];
        if (!typeId) return;

        try {
            const typeDetails = await ResourceService.getResourceTypeById(typeId);
            if (typeDetails && (typeDetails.configFields || typeDetails.fields)) {
                const fields = typeDetails.configFields || typeDetails.fields || [];

                setResourceConfigs(prev => ({
                    ...prev,
                    [typeName]: {
                        fields: fields.sort((a, b) => (a.order || 0) - (b.order || 0)).map(field => ({
                            name: field.name,
                            label: field.label,
                            required: field.required,
                            type: field.type === 'password' ? 'password' : 'text',
                            placeholder: field.placeholder,
                            helpText: field.helpText,
                            defaultValue: field.defaultValue
                        }))
                    }
                }));
            }
        } catch (error) {
            console.error('Error fetching resource type details:', error);
            message.error('Failed to load configuration fields');
        }
    };

    const loadResources = async (resourceSectionId) => {
        try {
            setLoadingSection('RESOURCES');
            const resourcesData = await ResourceService.getResources(resourceSectionId);

            const mappedResources = resourcesData.map(resource => ({
                id: resource.id,
                name: resource.resourceName,
                type: resource.resourceType,
                itemType: 'RESOURCES',
                description: resource.description,
                status: resource.status,
                configuration: resource.configuration,
                createdAt: resource.createdAt,
                updatedAt: resource.updatedAt,
                deletable: true
            }));

            setResources(mappedResources);

            setAllChildren(prev => prev.map(child => {
                if (child.id === resourceSectionId && child.itemType === 'RESOURCES') {
                    return { ...child, children: mappedResources };
                }
                return child;
            }));
        } catch (error) {
            console.error('Error loading resources:', error);
            message.error('Failed to load resources');
        } finally {
            setLoadingSection(null);
        }
    };

    const loadMappings = async (mappingSectionId) => {
        try {
            setLoadingSection('MAPPINGS');
            const mappingsData = await MappingService.getMappingsByItemId(mappingSectionId);

            const mappedMappings = mappingsData.map(mapping => ({
                id: mapping.id,
                name: mapping.mappingName,
                itemType: 'MAPPINGS',
                isActive: mapping.isActive,
                mappings: mapping.mappings,
                createdAt: mapping.createdAt,
                updatedAt: mapping.updatedAt,
                deletable: true
            }));

            setAllChildren(prev => prev.map(child => {
                if (child.id === mappingSectionId && child.itemType === 'MAPPINGS') {
                    return { ...child, children: mappedMappings };
                }
                return child;
            }));
        } catch (error) {
            console.error('Error loading mappings:', error);
            message.error('Failed to load mappings');
        } finally {
            setLoadingSection(null);
        }
    };

    const loadDataflows = async (dataflowsSectionId) => {
        try {
            setLoadingSection('DATAFLOWS');
            const dataflowsData = await DataflowService.getDataflows(dataflowsSectionId);

            // Fetch job versions for each dataflow to get the latest job name
            const mappedDataflows = await Promise.all(
                dataflowsData.map(async (dataflow) => {
                    try {
                        // Fetch all versions for this dataflow
                        const versions = await DataflowService.getJobVersions(dataflow.jobId);

                        // Get the latest version (first one in the array, or find by highest version number)
                        const latestVersion = versions && versions.length > 0 ? versions[0] : null;

                        return {
                            id: dataflow.id,
                            name: latestVersion?.jobName || dataflow.jobName || `Dataflow ${dataflow.id.substring(0, 8)} `,
                            jobId: dataflow.jobId,
                            itemType: 'DATAFLOWS',
                            itemId: dataflow.itemId,
                            createdAt: dataflow.createdAt,
                            createdBy: dataflow.createdBy,
                            deletable: true
                        };
                    } catch (error) {
                        console.error('Error fetching versions for dataflow:', dataflow.id, error);
                        // Fallback to basic info if version fetch fails
                        return {
                            id: dataflow.id,
                            name: dataflow.jobName || `Dataflow ${dataflow.id.substring(0, 8)} `,
                            jobId: dataflow.jobId,
                            itemType: 'DATAFLOWS',
                            itemId: dataflow.itemId,
                            createdAt: dataflow.createdAt,
                            createdBy: dataflow.createdBy,
                            deletable: true
                        };
                    }
                })
            );

            setAllChildren(prev => prev.map(child => {
                if (child.id === dataflowsSectionId && child.itemType === 'DATAFLOWS') {
                    return { ...child, children: mappedDataflows };
                }
                return child;
            }));
        } catch (error) {
            console.error('Error loading dataflows:', error);
            message.error('Failed to load dataflows');
        } finally {
            setLoadingSection(null);
        }
    };

    const handleSectionExpand = async (appId, itemType) => {
        if (itemType === 'RESOURCES') {
            const resourcesSection = allChildren.find(child => child.itemType === 'RESOURCES');
            if (resourcesSection?.id) {
                await loadResources(resourcesSection.id);
            }
        } else if (itemType === 'MAPPINGS') {
            const mappingsSection = allChildren.find(child => child.itemType === 'MAPPINGS');
            if (mappingsSection?.id) {
                await loadMappings(mappingsSection.id);
            }
        } else if (itemType === 'DATAFLOWS') {
            const dataflowsSection = allChildren.find(child => child.itemType === 'DATAFLOWS');
            if (dataflowsSection?.id) {
                await loadDataflows(dataflowsSection.id);
            }
        }
    };

    const loadContentData = async (componentId) => {
        try {
            setContentLoading(true);

            // Check if the selected component is a dataflow
            if (selectedComponent?.itemType === 'DATAFLOWS' && selectedComponent?.jobId) {
                // For dataflows, fetch all job versions using the jobId
                const jobVersions = await DataflowService.getJobVersions(selectedComponent.jobId);
                setContentData(jobVersions);
            } else {
                // For other components (resources, mappings), use the existing logic
                const data = await PipelineService.getComponentHistory(componentId);
                setContentData(data);
            }
        } catch (error) {
            console.log('No content data found:', error.message);
            setContentData([]);
        } finally {
            setContentLoading(false);
        }
    };

    const handleSelectComponent = async (item, updateUrl = true) => {
        if (!item || item.type === 'overview') {
            setSearchParams({});
            // Reset all states
            setIsCreatingResource(false);
            setIsEditingResource(false);
            setEditingResource(null);
            setIsCreatingDataflow(false);
            setIsEditingDataflow(false);
            setEditingDataflow(null);
            setIsCreatingMapping(false);
            setIsEditingMapping(false);
            setEditingMapping(null);
            setSelectedComponent(null);

            // Reset DataTable states
            setEditingDataTable(null);
            setIsCreatingDataTable(false);
            setIsEditingDataTable(false);
            return;
        }

        // Update URL params
        if (updateUrl) {
            if (item.itemType === 'DATAFLOWS') {
                setSearchParams({ dataflow: item.jobId || item.id });
            } else if (item.itemType === 'RESOURCES') {
                setSearchParams({ resource: item.id });
            } else if (item.itemType === 'MAPPINGS') {
                setSearchParams({ mapping: item.id });
            }
        }

        setIsCreatingResource(false);
        setIsEditingResource(false);
        setEditingResource(null);

        // Reset dataflow editing state
        setIsCreatingDataflow(false);
        setIsEditingDataflow(false);
        setEditingDataflow(null);

        // Reset mapping editing state
        setIsCreatingMapping(false);
        setIsEditingMapping(false);
        setEditingMapping(null);

        // Reset DataTable states
        setEditingDataTable(null);
        setIsCreatingDataTable(false);
        setIsEditingDataTable(false);

        // For dataflows, load latest published version into editor and show versions in sidebar
        if (item.itemType === 'DATAFLOWS') {
            setSelectedComponent(item);
            // Load versions for the selected dataflow
            if (item.jobId) {
                try {
                    setContentLoading(true);
                    const jobVersions = await DataflowService.getJobVersions(item.jobId);
                    setContentData(jobVersions);

                } catch (error) {
                    console.log('No versions found:', error.message);
                    setContentData([]);
                } finally {
                    setContentLoading(false);
                }
            }
            return;
        }

        if (item.itemType === 'RESOURCES') {
            try {
                setContentLoading(true);
                const resourceDetails = await ResourceService.getResourceById(item.id);
                setSelectedComponent({
                    ...resourceDetails,
                    itemType: 'RESOURCES',
                    type: resourceDetails.resourceType,
                    name: resourceDetails.resourceName
                });
            } catch (error) {
                console.error('Error fetching resource details:', error);
                message.error('Failed to load resource details');
            } finally {
                setContentLoading(false);
            }
        } else if (['DATATABLES', 'DATA_TABLE', 'DATATABLE', 'DataTable'].includes(item.itemType)) {
            try {
                setContentLoading(true);
                // 1. Fetch table schema from Schema Service (port 8888)
                const tableDetails = await DataTableService.getDataTableById(item.id);

                // 2. Fetch mapping from DataLoader Service (port 8083)
                let mapping = null;
                try {
                    mapping = await DataTableService.getDataTableMappingById(item.id);
                } catch (e) {
                    console.log('No mapping found for datatable on port 8083');
                }

                // Map columns to format expected by ConfigurableTable
                const mappedColumns = (tableDetails.columns || []).map((col, index) => ({
                    id: col.id || `col-${index}`,
                    accessorKey: col.name,
                    header: col.name,
                    dataType: col.dataType,
                    required: col.required,
                    description: col.description
                }));

                setSelectedComponent({
                    ...item,
                    ...tableDetails,
                    columns: mappedColumns,
                    data: tableDetails.data || [], // Use data if available
                    mapping: mapping,
                    itemType: 'DATATABLES',
                    name: tableDetails.tableName || item.name
                });
            } catch (error) {
                console.error('Error fetching datatable details:', error);
                message.error('Failed to load data table details');
                setSelectedComponent(item);
            } finally {
                setContentLoading(false);
            }
        } else {
            setSelectedComponent(item);
        }
    };

    const handleResourceAdd = () => {
        setEditingResource(null);
        setIsEditingResource(false);
        message.loading('Loading resource types...', 1);
        loadResourceTypes().then(() => {
            setIsCreatingResource(true);
            setSelectedComponent(null);
        });
    };

    const handleResourceSave = async (values) => {
        try {
            if (editingResource) {
                await ResourceService.updateResource(editingResource.id, values);
                message.success('Resource updated successfully');
            } else {
                const resourcesSection = allChildren.find(child => child.itemType === 'RESOURCES');
                if (!resourcesSection) {
                    message.error('Resources section not found');
                    return;
                }
                await ResourceService.createResource(resourcesSection.id, values);
                message.success('Resource created successfully');
            }

            setIsCreatingResource(false);
            setIsEditingResource(false);
            setEditingResource(null);

            await loadApplication();

            const resourcesSection = allChildren.find(child => child.itemType === 'RESOURCES');
            if (resourcesSection?.id) {
                await loadResources(resourcesSection.id);
            }

            if (editingResource && selectedComponent?.id === editingResource.id) {
                const updatedResource = await ResourceService.getResourceById(editingResource.id);
                setSelectedComponent({
                    ...updatedResource,
                    itemType: 'RESOURCES',
                    type: updatedResource.resourceType,
                    name: updatedResource.resourceName
                });
            }
        } catch (error) {
            if (error.isDuplicate || error.message?.includes('already exists')) {
                message.error(error.message || 'A resource with this configuration already exists');
            } else {
                message.error('Failed to save resource');
            }
            console.error('Error saving resource:', error);
        }
    };

    const handleResourceDelete = (resourceId) => {
        modal.confirm({
            title: 'Delete Resource',
            content: 'Are you sure you want to delete this resource? This action cannot be undone.',
            okText: 'Delete',
            okType: 'danger',
            onOk: async () => {
                try {
                    await ResourceService.deleteResource(resourceId);
                    message.success('Resource deleted successfully');

                    await loadApplication();

                    const resourcesSection = allChildren.find(child => child.itemType === 'RESOURCES');
                    if (resourcesSection?.id) {
                        await loadResources(resourcesSection.id);
                    }

                    if (selectedComponent?.id === resourceId) {
                        setSelectedComponent(null);
                        setIsEditingResource(false);
                    }
                } catch (error) {
                    message.error('Failed to delete resource');
                    console.error('Error deleting resource:', error);
                }
            }
        });
    };

    // DataTable Handlers
    // DataTable Handlers
    const handleDataTableAdd = () => {
        setEditingDataTable(null);
        setIsEditingDataTable(false);
        setIsCreatingDataTable(true);
        // Clean selection state
        setSelectedComponent(null);
    };

    const handleDataTableSave = async (values) => {
        try {
            // Use the stored section ID, fallback to root if not available
            const parentId = dataTablesSectionId || applicationId;

            const payload = {
                applicationId: parentId, // using section ID for creation
                ...values
            };

            // 1. Create the data table in Schema Service (port 8888)
            const createdTable = await DataTableService.createDataTable(payload);

            // 2. Add the mapping in DataLoader Service (port 8083) as requested
            if (createdTable && createdTable.id) {
                try {
                    await DataTableService.createDataTableMapping({
                        datatableId: createdTable.id,
                        applicationId: parentId // Use the DATATABLES section ID
                    });

                    // Update UI locally without full reload
                    const newTableItem = {
                        id: createdTable.id,
                        name: createdTable.tableName || values.tableName,
                        itemType: 'DATATABLES',
                        applicationId: parentId,
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString(),
                        deletable: true,
                        columns: (createdTable.columns || []).map((col, index) => ({
                            id: col.id || `col-${index}`,
                            accessorKey: col.name,
                            header: col.name,
                            dataType: col.dataType,
                            required: col.required,
                            description: col.description
                        })),
                        data: []
                    };

                    setAllChildren(prev => prev.map(child => {
                        if (['DATATABLES', 'DATA_TABLE', 'DATATABLE', 'DataTable'].includes(child.itemType)) {
                            return {
                                ...child,
                                children: [...(child.children || []), newTableItem]
                            };
                        }
                        return child;
                    }));

                    message.success('Data Table created successfully');
                    setIsCreatingDataTable(false);
                    handleSelectComponent(newTableItem);

                } catch (mappingError) {
                    console.error('Error creating data table mapping:', mappingError);
                    message.error('Table created but mapping failed');
                }
            }
        } catch (error) {
            console.error('Error creating data table:', error);
            message.error('Failed to create data table');
        }
    };

    const handleDataTableDelete = async (tableId) => {
        modal.confirm({
            title: 'Delete Data Table',
            content: 'Are you sure you want to delete this data table? This action cannot be undone.',
            okText: 'Delete',
            okType: 'danger',
            onOk: async () => {
                try {
                    await DataTableService.deleteDataTable(tableId);
                    message.success('Data table deleted');

                    setAllChildren(prev => prev.map(child => {
                        if (['DATATABLES', 'DATA_TABLE', 'DATATABLE', 'DataTable'].includes(child.itemType)) {
                            return {
                                ...child,
                                children: (child.children || []).filter(t => t.id !== tableId)
                            };
                        }
                        return child;
                    }));

                    if (selectedComponent?.id === tableId) {
                        setSelectedComponent(null);
                    }
                } catch (error) {
                    console.error('Error deleting data table:', error);
                    message.error('Failed to delete data table');
                }
            }
        });
    };

    const handleDataTableUpdate = async (tableId, updatedData) => {
        try {
            // Transform back if necessary (e.g. columns)
            const payload = {
                ...updatedData,
                columns: (updatedData.columns || []).map(col => ({
                    name: col.accessorKey || col.name,
                    dataType: col.dataType || 'string',
                    description: col.description || '',
                    required: col.required || false
                }))
            };

            await DataTableService.updateDataTable(tableId, payload);
            message.success('Data table updated');

            setAllChildren(prev => prev.map(child => {
                if (child.itemType === 'DATATABLES') {
                    return {
                        ...child,
                        children: (child.children || []).map(t =>
                            t.id === tableId ? { ...t, ...updatedData } : t
                        )
                    };
                }
                return child;
            }));

            // Update selected component if it's the same table
            if (selectedComponent?.id === tableId) {
                setSelectedComponent(prev => ({ ...prev, ...updatedData }));
            }
        } catch (error) {
            console.error('Error updating data table:', error);
            message.error('Failed to update data table');
        }
    };

    const handleDataflowAdd = () => {
        setEditingDataflow(null);
        setIsEditingDataflow(false);
        setIsCreatingDataflow(true);
        setSelectedComponent(null);
        setHasDataflowChanges(false);
        setDataflowKey(prev => prev + 1); // Force remount to reset to first step
    };



    const handleVersionSelect = async (version) => {
        console.log('[Version Select] DEBUG: Called with version:', version);
        console.log('[Version Select] DEBUG: Status:', version.status);

        try {
            message.loading({ content: 'Loading version details...', key: 'versionLoad' });

            let fullVersionDetails;

            if (version.status === 'DEPLOYED') {
                console.log('[Version Select] DEBUG: Entering DEPLOYED path');

                const deployId = version.deployId || version.id || version.jobId;
                const jobId = version.jobId;

                if (!deployId) {
                    console.error('[Version Select] No valid deploy ID found');
                    message.error({ content: 'Cannot load deployment: Missing ID', key: 'versionLoad' });
                    return;
                }

                // Optimization: If we have both IDs, fetch in parallel
                if (jobId) {
                    console.log('[Version Select] Fetching deployment and job config in parallel');
                    const [deployDetails, jobDetails] = await Promise.all([
                        DataflowService.getDataflowByJobId(jobId),
                        DataflowService.getDeploymentJobConfig(jobId)
                    ]);

                    fullVersionDetails = {
                        ...jobDetails,
                        ...deployDetails,
                        deployId: deployId,
                        jobName: jobDetails.jobName || jobDetails.name,
                        deployName: deployDetails.deployName || deployDetails.name
                    };
                } else {
                    // Fallback to sequential if jobId is missing
                    console.log('[Version Select] Fetching sequentially (missing jobId)');
                    const deployDetails = await DataflowService.getDeploymentById(deployId);
                    const jobConfigId = deployDetails.jobId || deployDetails.jobConfigId;

                    if (!jobConfigId) {
                        console.error('[Version Select] No job ID found in deployment details');
                        message.error({ content: 'Cannot load job config: Missing Job ID', key: 'versionLoad' });
                        return;
                    }

                    const jobDetails = await DataflowService.getDeploymentJobConfig(jobConfigId);

                    fullVersionDetails = {
                        ...jobDetails,
                        ...deployDetails,
                        deployId: deployId,
                        jobName: jobDetails.jobName || jobDetails.name,
                        deployName: deployDetails.deployName || deployDetails.name
                    };
                }
            } else {
                // For published versions, fetch job details
                fullVersionDetails = await DataflowService.getJobById(version.jobId || version.id);
            }

            setEditingDataflow(fullVersionDetails);
            setIsEditingDataflow(true);
            setIsCreatingDataflow(false);
            setCurrentDataflowValues(null); // Clear any pending changes
            setHasDataflowChanges(false); // Reset change tracking

            // Update selected component to reflect this version
            setSelectedComponent(prev => ({
                ...prev,
                ...fullVersionDetails
            }));

            message.success({ content: 'Version loaded', key: 'versionLoad' });
        } catch (error) {
            console.error('[Version Select] Error loading version details:', error);
            // message.error({ content: 'Failed to load version details', key: 'versionLoad' });
        }
    };

    const handleDataflowRowClick = (jobData) => {
        // Open directly in editor instead of drawer
        handleVersionSelect(jobData);
    };

    const handleVersionDeploy = async (version) => {
        try {
            message.loading({ content: 'Deploying version...', key: 'deploy' });
            // TODO: Add actual deploy API call here
            // await DataflowService.deployVersion(version.id);

            // For now, just show success
            setTimeout(() => {
                message.success({ content: `Version ${version.jobVersion || version.version} deployed successfully!`, key: 'deploy' });
            }, 1000);
        } catch (error) {
            console.error('Error deploying version:', error);
            message.error({ content: 'Failed to deploy version', key: 'deploy' });
        }
    };

    const handleVersionDelete = async (version) => {
        Modal.confirm({
            title: 'Delete Version',
            content: `Are you sure you want to delete version ${version.publishedVersion || 'this version'}?`,
            okText: 'Delete',
            okType: 'danger',
            cancelText: 'Cancel',
            onOk: async () => {
                try {
                    await DataflowService.deleteJobVersion(version.jobId);
                    message.success('Version deleted successfully');

                    // Reload versions for the sidebar
                    if (selectedComponent?.jobId) {
                        const jobVersions = await DataflowService.getJobVersions(selectedComponent.jobId);
                        setContentData(jobVersions);

                        // If we deleted the currently editing version, clear the editor
                        if (editingDataflow?.jobId === version.jobId) {
                            setEditingDataflow(null);
                            setIsEditingDataflow(false);
                            setCurrentDataflowValues(null);
                        }
                    }
                } catch (error) {
                    console.error('Error deleting version:', error);
                    message.error('Failed to delete version');
                }
            }
        });
    };

    // Compare two dataflow versions to detect changes
    const compareDataflowVersions = (oldVersion, newValues) => {
        // Helper function to deep compare objects
        const deepEqual = (obj1, obj2) => {
            if (obj1 === obj2) return true;
            if (obj1 == null || obj2 == null) return false;
            if (typeof obj1 !== 'object' || typeof obj2 !== 'object') return obj1 === obj2;

            const keys1 = Object.keys(obj1);
            const keys2 = Object.keys(obj2);

            if (keys1.length !== keys2.length) return false;

            for (let key of keys1) {
                if (!keys2.includes(key)) return false;
                if (!deepEqual(obj1[key], obj2[key])) return false;
            }

            return true;
        };

        // Compare all relevant fields
        const fieldsToCompare = [
            'jobName',
            'jobDescription',
            'impacts',
            'jobSeverity',
            'chunkSize',
            'mappingId',
            'sourceConfig',
            'targetConfig'
        ];

        for (let field of fieldsToCompare) {
            const oldValue = oldVersion[field];
            const newValue = newValues[field];

            if (!deepEqual(oldValue, newValue)) {
                console.log(`Change detected in field: ${field} `, { oldValue, newValue });
                return true; // Changes detected
            }
        }

        return false; // No changes detected
    };

    const handleDataflowSave = async (values, mode = 'publish') => {
        try {
            const dataflowsSection = allChildren.find(child => child.itemType === 'DATAFLOWS');
            if (!dataflowsSection) {
                message.error('Dataflows section not found');
                return;
            }

            // If publishing a new version, check if there are any changes from the latest version
            if (mode === 'publish' && (editingDataflow?.jobId || selectedComponent?.jobId)) {
                try {
                    const jobId = editingDataflow?.jobId || selectedComponent?.jobId;
                    console.log('[Version Check] Checking for changes, jobId:', jobId);

                    // Get the latest published version
                    const jobVersions = await DataflowService.getJobVersions(jobId);
                    console.log('[Version Check] Found versions:', jobVersions.length);

                    const latestVersion = jobVersions.find(v => v.status === 'PUBLISHED');
                    console.log('[Version Check] Latest published version:', latestVersion);

                    if (latestVersion) {
                        // Compare the current values with the latest version
                        const hasChanges = compareDataflowVersions(latestVersion, values);
                        console.log('[Version Check] Has changes:', hasChanges);

                        if (!hasChanges) {
                            message.warning('No changes detected. Cannot publish a new version without modifications.');
                            return;
                        }
                    }
                } catch (error) {
                    console.log('Error checking for changes:', error);
                    // Continue with publish if we can't check for changes
                }
            }

            let response;
            if (mode === 'update' && editingDataflow?.jobId) {
                // Update existing version - only send changed fields
                const changedFields = {};

                // Helper to check deep equality for objects
                const isDeepEqual = (obj1, obj2) => JSON.stringify(obj1) === JSON.stringify(obj2);

                // Check each field
                if (values.jobName !== editingDataflow.jobName && values.jobName !== editingDataflow.name) changedFields.jobName = values.jobName;
                if (values.jobDescription !== editingDataflow.jobDescription) changedFields.jobDescription = values.jobDescription;
                if (values.impacts !== editingDataflow.impacts) changedFields.impacts = values.impacts;
                if (values.jobSeverity !== editingDataflow.jobSeverity) changedFields.jobSeverity = values.jobSeverity;
                if (parseInt(values.chunkSize) !== parseInt(editingDataflow.chunkSize)) changedFields.chunkSize = values.chunkSize;
                if (values.mappingId !== editingDataflow.mappingId) changedFields.mappingId = values.mappingId;

                // Check source config
                if (!isDeepEqual(values.sourceConfig, editingDataflow.sourceConfig)) {
                    changedFields.sourceConfig = values.sourceConfig;
                }

                // Check target config
                if (!isDeepEqual(values.targetConfig, editingDataflow.targetConfig)) {
                    changedFields.targetConfig = values.targetConfig;
                }

                if (Object.keys(changedFields).length === 0) {
                    message.info('No changes to update');
                    return;
                }

                console.log('Updating dataflow with changed fields:', changedFields);
                response = await DataflowService.updateDataflow(editingDataflow.jobId, changedFields);
            } else {
                // Publish new version (jobId will be null/not included)
                response = await DataflowService.createDataflow(dataflowsSection.id, values);
            }

            // Check if response contains errors
            if (response?.causedBy && response.causedBy.length > 0) {
                const error = response.causedBy[0];
                if (error.code === '226002' || error.label === 'DUPLICATION') {
                    message.error('A dataflow with this configuration already exists');
                } else {
                    message.error(error.label || `Failed to ${mode === 'update' ? 'update' : 'publish'} dataflow`);
                }
                return;
            }

            message.success(`Dataflow ${mode === 'update' ? 'updated' : 'published'} successfully`);

            // Reload dataflows list
            // Reload dataflows list
            await loadDataflows(dataflowsSection.id);

            // Handle newly created dataflow
            if (mode !== 'update' && response) {
                console.log('New dataflow created:', response);

                // Construct the dataflow object for selection
                // We need to match the structure used in the sidebar list
                const newDataflow = {
                    ...response,
                    id: response.id,
                    jobId: response.jobId,
                    itemType: 'DATAFLOWS',
                    name: response.jobName || response.name,
                    // Add other fields if necessary
                };

                // Set as selected component
                setSelectedComponent(newDataflow);

                // Load versions for this new dataflow
                if (newDataflow.jobId) {
                    try {
                        const jobVersions = await DataflowService.getJobVersions(newDataflow.jobId);
                        setContentData(jobVersions);

                        // Load the latest version into the editor
                        const latestVersion = jobVersions[0];
                        if (latestVersion) {
                            setEditingDataflow(latestVersion);
                            setIsEditingDataflow(true);
                            setIsCreatingDataflow(false);
                        }
                    } catch (error) {
                        console.log('Error reloading versions for new dataflow:', error);
                    }
                }
            }
            // Handle updates to existing dataflow
            else if (selectedComponent?.jobId) {
                try {
                    const jobVersions = await DataflowService.getJobVersions(selectedComponent.jobId);
                    setContentData(jobVersions);

                    // Load the latest version into the editor
                    const latestVersion = jobVersions[0];
                    if (latestVersion) {
                        setEditingDataflow(latestVersion);
                    }
                } catch (error) {
                    console.log('Error reloading versions:', error);
                }
            }

            // If we just created a new dataflow, reset to first step for next creation
            if (mode === 'publish' && isCreatingDataflow) {
                setDataflowKey(prev => prev + 1); // Force remount to reset to first step
            }
        } catch (error) {
            console.error('Error saving dataflow:', error);

            // Check if error response has causedBy
            if (error.response?.data?.causedBy && error.response.data.causedBy.length > 0) {
                const apiError = error.response.data.causedBy[0];
                if (apiError.code === '226002' || apiError.label === 'DUPLICATION') {
                    message.error('A dataflow with this configuration already exists');
                } else {
                    message.error(apiError.label || `Failed to ${mode === 'update' ? 'update' : 'publish'} dataflow`);
                }
            } else {
                message.error(`Failed to ${mode === 'update' ? 'update' : 'publish'} dataflow`);
            }
        }
    };

    const handleDataflowDelete = (id) => {
        modal.confirm({
            title: 'Delete Dataflow',
            content: 'Are you sure you want to delete this dataflow? This will delete all versions.',
            okText: 'Delete',
            okType: 'danger',
            onOk: async () => {
                try {
                    // Find the dataflow to get its jobId
                    const dataflowsSection = allChildren.find(child => child.itemType === 'DATAFLOWS');
                    const dataflow = dataflowsSection?.children?.find(c => c.id === id);

                    if (!dataflow?.jobId) {
                        message.error('Dataflow job ID not found');
                        return;
                    }

                    // Call delete API
                    await DataflowService.deleteDataflow(dataflow.jobId);
                    message.success('Dataflow deleted successfully');

                    // Reload dataflows list
                    if (dataflowsSection?.id) {
                        await loadDataflows(dataflowsSection.id);
                    }

                    // Clear selection if deleted item was selected
                    if (selectedComponent?.id === id) {
                        setSelectedComponent(null);
                        setIsEditingDataflow(false);
                    }
                } catch (error) {
                    console.error('Error deleting dataflow:', error);
                    message.error('Failed to delete dataflow');
                }
            }
        });
    };

    const handleDataflowDeploy = (version) => {
        setVersionToDeploy(version);
        setDeployModalVisible(true);
    };

    const handleDeploySubmit = async (deployData) => {
        try {
            message.loading({ content: 'Deploying version...', key: 'deploy' });
            await DataflowService.deployVersion(deployData);
            message.success({ content: `Version deployed successfully!`, key: 'deploy' });
            setDeployModalVisible(false);
            setVersionToDeploy(null);

            // Reload versions to reflect deployment status if applicable
            const parentId = selectedComponent?.parentJobId || selectedComponent?.jobId;
            if (parentId) {
                try {
                    const jobVersions = await DataflowService.getJobVersions(parentId);
                    setContentData(jobVersions);
                } catch (err) {
                    console.error('Error reloading versions:', err);
                }
            }
        } catch (error) {
            console.error('Error deploying version:', error);
            message.error({ content: error.message || 'Failed to deploy version', key: 'deploy' });
        }
    };

    const handleDataflowRun = (version) => {
        setVersionToRun(version);
        setRunModalVisible(true);
    };

    const handleDataflowChange = useCallback((values) => {
        setCurrentDataflowValues(values);
        setHasDataflowChanges(true);
    }, []);

    const handleRunSubmit = async (runData) => {
        try {
            console.log('Running manual job:', runData);
            message.loading({ content: 'Starting manual run...', key: 'run' });

            // TODO: Add actual run API call here
            // await DataflowService.runJob(runData);

            // For now, just show success
            setTimeout(() => {
                message.success({ content: `Manual run '${runData.runName}' started successfully!`, key: 'run' });
                setRunModalVisible(false);
                setVersionToRun(null);
            }, 1000);
        } catch (error) {
            console.error('Error running job:', error);
            message.error({ content: 'Failed to start manual run', key: 'run' });
        }
    };

    const handleMappingAdd = () => {
        // Reset dataflow editing state
        setIsCreatingDataflow(false);
        setIsEditingDataflow(false);
        setEditingDataflow(null);

        const mappingsSection = allChildren.find(child => child.itemType === 'MAPPINGS');

        // Create temporary mapping to show in list immediately
        const tempMapping = {
            id: `temp_${Date.now()} `,
            name: 'New Mapping',
            itemType: 'MAPPINGS',
            isActive: true,
            mappings: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            deletable: true,
            isTemp: true
        };

        // Add to list immediately
        setAllChildren(prev => prev.map(child => {
            if (child.id === mappingsSection.id && child.itemType === 'MAPPINGS') {
                return { ...child, children: [...(child.children || []), tempMapping] };
            }
            return child;
        }));

        // Select and edit the new mapping
        setEditingMapping(tempMapping);
        setIsEditingMapping(true);
        setIsCreatingMapping(true);
        setSelectedComponent(tempMapping);

        const resourcesSection = allChildren.find(child => child.itemType === 'RESOURCES');
        if (resourcesSection?.id && resources.length === 0) {
            loadResources(resourcesSection.id);
        }
    };

    const handleMappingEdit = (mapping) => {
        // Reset dataflow editing state
        setIsCreatingDataflow(false);
        setIsEditingDataflow(false);
        setEditingDataflow(null);

        setEditingMapping(mapping);
        setIsEditingMapping(true);
        setIsCreatingMapping(false);
        setSelectedComponent({ ...mapping, itemType: 'MAPPINGS' });

        const resourcesSection = allChildren.find(child => child.itemType === 'RESOURCES');
        if (resourcesSection?.id && resources.length === 0) {
            loadResources(resourcesSection.id);
        }
    };

    const handleMappingSave = async (mappingData) => {
        try {
            const mappingsSection = allChildren.find(child => child.itemType === 'MAPPINGS');

            if (editingMapping && !editingMapping.isTemp) {
                // Updating an existing real mapping
                await MappingService.updateMapping(editingMapping.id, mappingData);
                message.success('Mapping updated successfully');

                // Reload mappings to get fresh data
                if (mappingsSection?.id) {
                    await loadMappings(mappingsSection.id);
                }
            } else {
                // Creating a new mapping (either from temp or fresh)
                if (!mappingsSection?.id) {
                    message.error('MAPPINGS section not found');
                    return;
                }

                // Create on server
                const createdMapping = await MappingService.createMapping(mappingsSection.id, mappingData);
                message.success('Mapping created successfully');

                // Update the temp mapping with real ID and data
                setAllChildren(prev => prev.map(child => {
                    if (child.id === mappingsSection.id && child.itemType === 'MAPPINGS') {
                        return {
                            ...child,
                            children: (child.children || []).map(m =>
                                m.id === editingMapping?.id
                                    ? {
                                        ...m,
                                        id: createdMapping.id,
                                        name: mappingData.mappingName || m.name,
                                        isTemp: false
                                    }
                                    : m
                            )
                        };
                    }
                    return child;
                }));

                // Update selected component and editing mapping
                const updatedMapping = {
                    ...editingMapping,
                    id: createdMapping.id,
                    name: mappingData.mappingName || editingMapping.name,
                    isTemp: false
                };
                setSelectedComponent(updatedMapping);
                setEditingMapping(updatedMapping);
                setIsCreatingMapping(false);
            }
        } catch (error) {
            message.error('Failed to save mapping');
            console.error('Error saving mapping:', error);

            // Remove temp mapping on error if it was a new creation
            if (editingMapping?.isTemp) {
                const mappingsSection = allChildren.find(child => child.itemType === 'MAPPINGS');
                if (mappingsSection?.id) {
                    setAllChildren(prev => prev.map(child => {
                        if (child.id === mappingsSection.id && child.itemType === 'MAPPINGS') {
                            return {
                                ...child,
                                children: (child.children || []).filter(m => m.id !== editingMapping.id)
                            };
                        }
                        return child;
                    }));
                    setSelectedComponent(null);
                    setEditingMapping(null);
                    setIsCreatingMapping(false);
                    setIsEditingMapping(false);
                }
            }
        }
    };

    const handleMappingDelete = (mappingId) => {
        modal.confirm({
            title: 'Delete Mapping',
            content: 'Are you sure you want to delete this mapping?',
            okText: 'Delete',
            okType: 'danger',
            onOk: async () => {
                try {
                    await MappingService.deleteMapping(mappingId);
                    message.success('Mapping deleted successfully');

                    const mappingsSection = allChildren.find(child => child.itemType === 'MAPPINGS');
                    if (mappingsSection?.id) {
                        await loadMappings(mappingsSection.id);
                    }

                    if (selectedComponent?.id === mappingId) {
                        setSelectedComponent(null);
                    }
                } catch (error) {
                    message.error('Failed to delete mapping');
                }
            }
        });
    };

    const handleMappingNameChange = (mappingId, newName) => {
        // Update the mapping name in the list in real-time
        setAllChildren(prev => prev.map(child => {
            if (child.itemType === 'MAPPINGS') {
                return {
                    ...child,
                    children: (child.children || []).map(m =>
                        m.id === mappingId ? { ...m, name: newName } : m
                    )
                };
            }
            return child;
        }));

        // Also update selectedComponent if it's the current mapping
        if (selectedComponent?.id === mappingId) {
            setSelectedComponent(prev => ({ ...prev, name: newName }));
        }

        // Also update editingMapping if it's the current mapping
        if (editingMapping?.id === mappingId) {
            setEditingMapping(prev => ({ ...prev, name: newName }));
        }
    };



    if (loading) {
        return (
            <Layout style={{ minHeight: '100vh' }}>
                <Sidebar />
                <Layout>
                    <AppHeader />
                    <Content style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 'calc(100vh - 50px)', background: '#fafafa' }}>
                        <Spin size="large" tip="Loading application..." />
                    </Content>
                </Layout>
            </Layout>
        );
    }

    if (!application) {
        return null;
    }

    // Define breadcrumbs
    const breadcrumbs = [
        {
            icon: <HomeOutlined />,
            label: 'Home',
            onClick: () => navigate('/')
        },
        {
            label: 'Applications',
            onClick: () => navigate('/applications')
        },
        {
            icon: <AppstoreOutlined />,
            label: application?.name || 'Application',
            onClick: () => handleSelectComponent(null)
        },
        ...(selectedComponent ? [{
            label: selectedComponent.name,
            icon: (selectedComponent.itemType === 'DATATABLES' || ['DATATABLES', 'DATA_TABLE', 'DATATABLE', 'DataTable'].includes(selectedComponent.itemType)) ? <TableOutlined /> :
                selectedComponent.itemType === 'RESOURCES' ? <DatabaseOutlined /> :
                    selectedComponent.itemType === 'DATAFLOWS' ? <BranchesOutlined /> :
                        <FileTextOutlined />
        }] : [])
    ];

    const handleDashboardAction = (action, item) => {
        switch (action) {
            case 'createDataflow':
                setIsCreatingDataflow(true);
                setEditingDataflow(null);
                setSelectedComponent(null);
                break;
            case 'createResource':
                setIsCreatingResource(true);
                setEditingResource(null);
                setSelectedComponent(null);
                break;
            case 'createMapping':
                setIsCreatingMapping(true);
                setEditingMapping(null);
                setSelectedComponent(null);
                break;
            case 'viewAllDataflows':
                const dataflowsSection = allChildren.find(c => c.itemType === 'DATAFLOWS');
                if (dataflowsSection) {
                    setExpandedKeys(prev => [...prev, dataflowsSection.key]);
                    // Optionally scroll to it or highlight it
                }
                break;
            case 'openDataflow':
                if (item) {
                    handleSelectComponent(item);
                }
                break;
            case 'runDeployment':
                if (item) {
                    handleDataflowDeploy(item);
                }
                break;
            default:
                break;
        }
    };

    return (
        <Spin spinning={isLoadingVersion} size="large" style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 9999 }}>
            <Layout style={{ minHeight: '100vh' }}>
                <ConfigProvider
                    theme={{
                        token: {
                            // Global tokens - Compact Mode
                            borderRadius: 2,
                            borderRadiusLG: 2,
                            borderRadiusSM: 2,
                            fontSize: 12,
                            fontSizeSM: 11,
                            fontSizeLG: 13,
                            controlHeight: 28,
                            controlHeightSM: 24,
                            controlHeightLG: 32,
                            padding: 8,
                            paddingSM: 6,
                            paddingXS: 4,
                        },
                        components: {
                            Modal: {
                                borderRadiusLG: 2,
                            },
                            Button: {
                                borderRadius: 2,
                                borderRadiusSM: 2,
                                borderRadiusLG: 2,
                                fontSize: 12,
                                controlHeight: 28,
                                paddingContentHorizontal: 12,
                            },
                            Input: {
                                borderRadius: 2,
                                fontSize: 12,
                                controlHeight: 28,
                                paddingBlock: 2,
                                paddingInline: 8,
                            },
                            Select: {
                                borderRadius: 2,
                                fontSize: 12,
                                controlHeight: 28,
                            },
                            InputNumber: {
                                borderRadius: 2,
                                fontSize: 12,
                                controlHeight: 28,
                            },
                            DatePicker: {
                                borderRadius: 2,
                                fontSize: 12,
                                controlHeight: 28,
                            },
                            Switch: {
                                fontSize: 12,
                            },
                            Checkbox: {
                                fontSize: 12,
                            },
                            Radio: {
                                fontSize: 12,
                            },
                            Form: {
                                labelFontSize: 12,
                                labelHeight: 28,
                                itemMarginBottom: 12,
                            },
                            Card: {
                                borderRadiusLG: 2,
                                fontSize: 12,
                                paddingLG: 16,
                            },
                            Table: {
                                fontSize: 12,
                                cellPaddingBlock: 6,
                                headerBg: '#fafafa',
                            },
                            Tabs: {
                                fontSize: 12,
                            },
                            Typography: {
                                fontSize: 12,
                            },
                            Collapse: {
                                headerPadding: '8px 12px',
                                contentPadding: '8px 12px',
                            },
                            List: {
                                itemPadding: '4px 0',
                            }
                        },
                    }}
                >
                    {contextHolder}
                </ConfigProvider>
                <Sidebar />
                <Layout>
                    <AppHeader breadcrumbs={breadcrumbs} />
                    <Content style={{ padding: 0, background: '#fff', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 50px)' }}>
                        {/* Main Content Area */}
                        <div style={{ display: 'flex', flex: 1, overflow: 'hidden', width: '100%' }}>
                            {/* Component Sidebar */}
                            <div style={{
                                width: 280,
                                borderRight: '1px solid #e8e8e8',
                                background: '#fff',
                                display: 'flex',
                                flexDirection: 'column',
                                height: '100%',
                                position: 'relative',
                                overflow: 'hidden'
                            }}>

                                <ComponentPanel
                                    application={{
                                        ...application,
                                        children: allChildren
                                    }}
                                    selectedItem={selectedComponent ? { type: 'component', item: selectedComponent } : null}
                                    onResourceClick={handleSelectComponent}
                                    onResourceEdit={(item) => { setEditingResource(item); setIsEditingResource(true); }}
                                    onResourceDelete={handleResourceDelete}
                                    onResourceAdd={handleResourceAdd}
                                    onDataflowClick={handleSelectComponent}
                                    onDataflowEdit={handleSelectComponent}
                                    onDataflowDelete={handleDataflowDelete}
                                    onDataflowAdd={handleDataflowAdd}
                                    onMappingClick={handleMappingEdit}
                                    onMappingEdit={handleMappingEdit}
                                    onMappingDelete={handleMappingDelete}
                                    onMappingAdd={handleMappingAdd}
                                    onSectionExpand={handleSectionExpand}
                                    loading={childrenLoading}
                                    loadingSection={loadingSection}
                                    onDataTableClick={handleSelectComponent}
                                    onDataTableEdit={handleSelectComponent}
                                    onDataTableDelete={handleDataTableDelete}
                                    onDataTableAdd={handleDataTableAdd}
                                />
                            </div>

                            {/* Content Panel */}
                            {/* Content Panel */}
                            <div style={{ flex: 1, overflow: 'hidden', background: '#fff', minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                                {(isCreatingDataflow || isEditingDataflow) && (
                                    <div style={{
                                        padding: '8px 16px',
                                        borderBottom: '1px solid #f0f0f0',
                                        background: '#fff',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between'
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                            {(isCreatingDataflow || isEditingDataflow) && (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                    {isCreatingDataflow ? (
                                                        <Title level={5} style={{ margin: 0 }}>
                                                            Create New Dataflow
                                                        </Title>
                                                    ) : (
                                                        <>
                                                            <Text strong style={{ fontSize: 13 }}>Dataflow Name</Text>
                                                            <Title level={5} style={{ margin: 0 }}>
                                                                {editingDataflow?.jobName || editingDataflow?.name || 'New Dataflow'}
                                                            </Title>
                                                            {editingDataflow?.publishedVersion && (
                                                                <Tag color="blue" style={{ margin: 0 }}>
                                                                    {editingDataflow.publishedVersion}
                                                                </Tag>
                                                            )}
                                                        </>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                        {(isCreatingDataflow || isEditingDataflow) && (
                                            <Space>
                                                <Button
                                                    onClick={() => {
                                                        setIsCreatingDataflow(false);
                                                        setIsEditingDataflow(false);
                                                        setEditingDataflow(null);
                                                        setCurrentDataflowValues(null);
                                                        setHasDataflowChanges(false);
                                                    }}
                                                >
                                                    Cancel
                                                </Button>
                                                {isCreatingDataflow ? (
                                                    <Button
                                                        type="primary"
                                                        icon={<PlusCircleOutlined />}
                                                        onClick={() => {
                                                            modal.confirm({
                                                                title: 'Create Dataflow',
                                                                content: 'Are you sure you want to create this dataflow?',
                                                                okText: 'Create',
                                                                okType: 'primary',
                                                                onOk: () => {
                                                                    handleDataflowSave(currentDataflowValues, 'publish');
                                                                }
                                                            });
                                                        }}
                                                    >
                                                        Create
                                                    </Button>
                                                ) : isEditingDataflow && (
                                                    <Button
                                                        icon={<SaveOutlined />}
                                                        disabled={!hasDataflowChanges}
                                                        onClick={() => {
                                                            handleDataflowSave(
                                                                currentDataflowValues || {
                                                                    jobName: editingDataflow?.name,
                                                                    jobDescription: editingDataflow?.jobDescription,
                                                                    impacts: editingDataflow?.impacts,
                                                                    jobSeverity: editingDataflow?.jobSeverity,
                                                                    chunkSize: editingDataflow?.chunkSize,
                                                                    mappingId: editingDataflow?.mappingId,
                                                                    sourceConfig: editingDataflow?.sourceConfig,
                                                                    targetConfig: editingDataflow?.targetConfig
                                                                }, 'update');
                                                            setHasDataflowChanges(false);
                                                        }}
                                                    >
                                                        Update
                                                    </Button>
                                                )}
                                            </Space>
                                        )}
                                    </div>
                                )}
                                <div style={{ flex: 1, overflow: 'auto' }}>
                                    {isCreatingResource ? (
                                        <ResourceCreationForm
                                            applicationId={application?.id}
                                            resourceConfigs={resourceConfigs}
                                            onSuccess={handleResourceSave}
                                            onCancel={() => setIsCreatingResource(false)}
                                            onTypeChange={handleResourceTypeChange}
                                            mode="create"
                                        />
                                    ) : isEditingResource && selectedComponent ? (
                                        <ResourceCreationForm
                                            applicationId={application?.id}
                                            resourceConfigs={resourceConfigs}
                                            initialValues={selectedComponent}
                                            onSuccess={handleResourceSave}
                                            onCancel={() => setIsEditingResource(false)}
                                            onTypeChange={handleResourceTypeChange}
                                            mode="edit"
                                        />
                                    ) : selectedComponent?.itemType === 'RESOURCES' ? (
                                        <ResourceView
                                            item={selectedComponent}
                                            appId={application.id}
                                            resourceConfigs={resourceConfigs}
                                            onEdit={(appId, item) => {
                                                setEditingResource(item);
                                                setIsEditingResource(true);
                                                if (!selectedComponent || selectedComponent.id !== item.id) {
                                                    setSelectedComponent({ ...item, itemType: 'RESOURCES' });
                                                }
                                            }}
                                            onDelete={(appId, resourceId) => handleResourceDelete(resourceId)}
                                        />
                                    ) : isCreatingDataflow || isEditingDataflow ? (
                                        <DataflowEditor
                                            key={editingDataflow?.id || editingDataflow?.jobId || `new-dataflow-${dataflowKey}`}
                                            dataflow={editingDataflow}
                                            applicationId={applicationId}
                                            resourcesSectionId={allChildren.find(child => child.itemType === 'RESOURCES')?.id}
                                            mappingsSectionId={allChildren.find(child => child.itemType === 'MAPPINGS')?.id}
                                            onSave={handleDataflowSave}
                                            onCancel={(shouldDelete) => {
                                                if (shouldDelete && (editingDataflow?.id || selectedComponent?.id)) {
                                                    handleDataflowDelete(editingDataflow?.id || selectedComponent?.id);
                                                } else {
                                                    setIsCreatingDataflow(false);
                                                    setIsEditingDataflow(false);
                                                    setEditingDataflow(null);
                                                    setCurrentDataflowValues(null);
                                                    setSelectedComponent(null);
                                                }
                                            }}
                                            isEditing={isEditingDataflow}
                                            onChange={handleDataflowChange}
                                        />
                                    ) : isCreatingMapping || isEditingMapping ? (
                                        <MappingEditor
                                            mapping={editingMapping}
                                            resources={resources}
                                            mappingId={editingMapping?.id || selectedComponent?.id}
                                            onSave={handleMappingSave}
                                            onNameChange={handleMappingNameChange}
                                            isEditing={isCreatingMapping || isEditingMapping}
                                            onCancel={(shouldDelete) => {
                                                if (shouldDelete && (editingMapping?.id || selectedComponent?.id)) {
                                                    handleMappingDelete(editingMapping?.id || selectedComponent?.id);
                                                } else {
                                                    setIsCreatingMapping(false);
                                                    setIsEditingMapping(false);
                                                    setEditingMapping(null);
                                                    setSelectedComponent(null);
                                                }
                                            }}
                                        />
                                    ) : isCreatingDataTable ? (
                                        <div style={{ padding: '24px', background: '#fff', height: '100%', overflowY: 'auto' }}>
                                            <div style={{ width: '100%' }}>
                                                <Title level={4} style={{ marginBottom: 24 }}>Create Data Table</Title>
                                                <DataTableDesigner
                                                    onSave={handleDataTableSave}
                                                    onCancel={() => setIsCreatingDataTable(false)}
                                                />
                                            </div>
                                        </div>
                                    ) : (selectedComponent?.itemType === 'DATATABLES' || ['DATATABLES', 'DATA_TABLE', 'DATATABLE', 'DataTable'].includes(selectedComponent?.itemType)) ? (
                                        <div style={{ height: '100%', padding: '16px', display: 'flex', flexDirection: 'column' }}>
                                            {/* Enhanced DataTable Header Section */}
                                            <div style={{
                                                marginBottom: '16px',
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'flex-start',
                                                padding: '4px 0'
                                            }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                                    <div style={{
                                                        width: '42px',
                                                        height: '42px',
                                                        borderRadius: '8px',
                                                        background: '#f9f0ff',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        border: '1px solid #efdbff'
                                                    }}>
                                                        <DatabaseOutlined style={{ fontSize: '20px', color: '#722ed1' }} />
                                                    </div>
                                                    <div>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                                                            <Title level={4} style={{ margin: 0, fontWeight: 600 }}>{selectedComponent.name}</Title>
                                                            <Tag color="purple" style={{ borderRadius: '4px', margin: 0, fontSize: '10px' }}>DATA TABLE</Tag>
                                                            <Tag color="cyan" style={{ borderRadius: '4px', margin: 0, fontSize: '10px' }}>ACTIVE</Tag>
                                                        </div>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                            <Text type="secondary" style={{ fontSize: '11px' }}>
                                                                ID: <Text code style={{ fontSize: '10px' }}>{selectedComponent.id}</Text>
                                                            </Text>
                                                            <Divider type="vertical" />
                                                            <Text type="secondary" style={{ fontSize: '11px' }}>
                                                                Last Sync: {selectedComponent.updatedAt ? new Date(selectedComponent.updatedAt).toLocaleTimeString() : 'Just now'}
                                                            </Text>
                                                            <Divider type="vertical" />
                                                            <Text type="secondary" style={{ fontSize: '11px' }}>
                                                                Schema: {selectedComponent.columns?.length || 0} fields
                                                            </Text>
                                                        </div>
                                                    </div>
                                                </div>

                                                <Space size={8}>
                                                    <Tooltip title="Reload Data">
                                                        <Button
                                                            size="small"
                                                            icon={<SyncOutlined />}
                                                            onClick={() => handleSelectComponent(selectedComponent)}
                                                        />
                                                    </Tooltip>
                                                    <Button
                                                        size="small"
                                                        icon={<EditOutlined />}
                                                        onClick={() => {
                                                            setEditingDataTable(selectedComponent);
                                                            setIsEditingDataTable(true);
                                                        }}
                                                    >
                                                        Edit Design
                                                    </Button>
                                                    <Dropdown
                                                        menu={{
                                                            items: [
                                                                { key: 'export', label: 'Export Data', icon: <DownloadOutlined /> },
                                                                { key: 'share', label: 'Share Table', icon: <TeamOutlined /> },
                                                                { type: 'divider' },
                                                                { key: 'delete', label: 'Delete Table', icon: <DeleteOutlined />, danger: true },
                                                            ]
                                                        }}
                                                    >
                                                        <Button size="small" icon={<MoreOutlined />} />
                                                    </Dropdown>
                                                </Space>
                                            </div>

                                            <div style={{
                                                flex: 1,
                                                border: '1px solid #f0f0f0',
                                                borderRadius: '8px',
                                                overflow: 'hidden',
                                                background: '#fff',
                                                boxShadow: '0 2px 8px rgba(0,0,0,0.02)'
                                            }}>
                                                <ConfigurableTable
                                                    key={selectedComponent.id}
                                                    tableId={selectedComponent.id}
                                                    tableName={selectedComponent.name}
                                                    description={selectedComponent.description}
                                                    createdAt={selectedComponent.createdAt}
                                                    updatedAt={selectedComponent.updatedAt}
                                                    initialColumns={selectedComponent.columns}
                                                    initialData={selectedComponent.data}
                                                    onUpdate={handleDataTableUpdate}
                                                    onDelete={handleDataTableDelete}
                                                />
                                            </div>
                                        </div>
                                    ) : selectedComponent ? (
                                        <ContentPanel
                                            application={application}
                                            component={selectedComponent}
                                            contentData={contentData}
                                            loading={contentLoading}
                                            spaceName={currentSpace?.name}
                                            onResourceAdd={handleResourceAdd}
                                            onDataflowRowClick={handleDataflowRowClick}
                                            onRefresh={() => loadContentData(selectedComponent?.id)}
                                        />
                                    ) : (
                                        <ApplicationDashboard
                                            application={application}
                                            allChildren={allChildren}
                                            onAction={handleDashboardAction}
                                        />
                                    )}
                                </div>
                            </div>

                            {/* Context Sidebar - Fixed Right Panel */}
                            <ContextSidebar
                                application={application}
                                versions={(selectedComponent?.itemType === 'DATAFLOWS' || isEditingDataflow || isCreatingDataflow) ? contentData : []}
                                onVersionSelect={handleVersionSelect}
                                onDelete={handleVersionDelete}
                                onDeploy={handleDataflowDeploy}
                                onPublish={() => {
                                    modal.confirm({
                                        title: 'Publish New Version',
                                        content: 'Are you sure you want to publish a new version of this dataflow?',
                                        okText: 'Publish',
                                        okType: 'primary',
                                        onOk: () => {
                                            // For publishing new version: merge original data with edited values
                                            const { jobId, ...originalDataWithoutJobId } = editingDataflow || {};
                                            const mergedSourceConfig = currentDataflowValues?.sourceConfig
                                                ? { ...editingDataflow?.sourceConfig, ...currentDataflowValues.sourceConfig }
                                                : editingDataflow?.sourceConfig;
                                            const mergedTargetConfig = currentDataflowValues?.targetConfig
                                                ? { ...editingDataflow?.targetConfig, ...currentDataflowValues.targetConfig }
                                                : editingDataflow?.targetConfig;
                                            const publishValues = {
                                                ...originalDataWithoutJobId,
                                                ...(currentDataflowValues || {}),
                                                sourceConfig: mergedSourceConfig,
                                                targetConfig: mergedTargetConfig,
                                                parentJobId: editingDataflow?.parentJobId || editingDataflow?.jobId,
                                                jobId: undefined
                                            };
                                            delete publishValues.jobId;
                                            handleDataflowSave(publishValues, 'publish');
                                        }
                                    });
                                }}
                                onRun={handleDataflowRun}
                                isDataflowContext={selectedComponent?.itemType === 'DATAFLOWS' || isEditingDataflow || isCreatingDataflow}
                            />
                        </div>
                    </Content>
                </Layout>
            </Layout>
            <DeployModal
                visible={deployModalVisible}
                onCancel={() => setDeployModalVisible(false)}
                onDeploy={handleDeploySubmit}
                version={versionToDeploy}
            />

            <RunModal
                visible={runModalVisible}
                onCancel={() => setRunModalVisible(false)}
                onRun={handleRunSubmit}
                version={versionToRun}
            />

            <Drawer
                title={
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                        <Space>
                            <FileTextOutlined />
                            <span>{viewingDataflow?.jobName || viewingDataflow?.name || 'Dataflow Details'}</span>
                            {viewingDataflow?.publishedVersion && <Tag color="blue">{viewingDataflow.publishedVersion}</Tag>}
                        </Space>
                        <Space>
                            <Button
                                type="primary"
                                icon={<EditOutlined />}
                                onClick={() => {
                                    setEditingDataflow(viewingDataflow);
                                    setIsEditingDataflow(true);
                                    setViewingDataflow(null);
                                    setEnrichedDataflow(null);
                                }}
                            >
                                Edit
                            </Button>
                        </Space>
                    </div>
                }
                placement="right"
                width={600}
                onClose={() => {
                    setViewingDataflow(null);
                    setEnrichedDataflow(null);
                }}
                open={!!viewingDataflow}
                styles={{ body: { paddingBottom: 80 } }}
            >
                {(enrichedDataflow || viewingDataflow) && (
                    <Space direction="vertical" size="large" style={{ width: '100%' }}>
                        <Descriptions title="Job Information" bordered column={1} size="small">
                            <Descriptions.Item label="Name">{viewingDataflow.jobName || viewingDataflow.name}</Descriptions.Item>
                            <Descriptions.Item label="Description">{viewingDataflow.jobDescription || '-'}</Descriptions.Item>
                            <Descriptions.Item label="Severity">
                                <Tag color={
                                    viewingDataflow.jobSeverity === 'Critical' ? 'red' :
                                        viewingDataflow.jobSeverity === 'High' ? 'orange' :
                                            viewingDataflow.jobSeverity === 'Medium' ? 'blue' : 'green'
                                }>
                                    {viewingDataflow.jobSeverity || 'Medium'}
                                </Tag>
                            </Descriptions.Item>
                            <Descriptions.Item label="Chunk Size">{viewingDataflow.chunkSize || 1000}</Descriptions.Item>
                            <Descriptions.Item label="Impacts">{viewingDataflow.impacts || '-'}</Descriptions.Item>
                        </Descriptions>

                        <Descriptions title="Source Configuration" bordered column={1} size="small">
                            <Descriptions.Item label="Resource">
                                {enrichedDataflow?.sourceName || viewingDataflow.sourceConfig?.sourceId || '-'}
                            </Descriptions.Item>
                            {viewingDataflow.sourceConfig?.configFields && Object.entries(viewingDataflow.sourceConfig.configFields).map(([key, value]) => (
                                <Descriptions.Item key={key} label={key}>{value}</Descriptions.Item>
                            ))}
                        </Descriptions>

                        <Descriptions title="Mapping" bordered column={1} size="small">
                            <Descriptions.Item label="Mapping">
                                {enrichedDataflow?.mappingName || viewingDataflow.mappingId || '-'}
                            </Descriptions.Item>
                        </Descriptions>

                        <Descriptions title="Target Configuration" bordered column={1} size="small">
                            <Descriptions.Item label="Resource">
                                {enrichedDataflow?.targetName || viewingDataflow.targetConfig?.targetId || '-'}
                            </Descriptions.Item>
                            {viewingDataflow.targetConfig?.configFields && Object.entries(viewingDataflow.targetConfig.configFields).map(([key, value]) => (
                                <Descriptions.Item key={key} label={key}>{value}</Descriptions.Item>
                            ))}
                        </Descriptions>
                    </Space>
                )}
            </Drawer>
        </Spin>
    );
}
