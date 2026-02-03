import React, { useState, useRef, useEffect } from 'react';
import CronBuilder from './CronBuilder';
import MappingEditor from '../Mappings/MappingEditor';
import JobInfoSection from './JobInfoSection';
import SourceConfigSection from './SourceConfigSection';
import MappingSection from './MappingSection';
import TargetConfigSection from './TargetConfigSection';
import { Layout, Typography, Button, Space, Card, Input, Tabs, Divider, Switch, Select, List, Empty, Spin, message, Steps, Alert } from 'antd';
import {
    ArrowRightOutlined,
    ArrowLeftOutlined,
    SaveOutlined,
    CloseOutlined,
    SettingOutlined,
    DatabaseOutlined,
    FileTextOutlined,
    DeploymentUnitOutlined,
    CheckCircleOutlined,
    PlayCircleOutlined,
    FullscreenOutlined,
    EditOutlined,
    PlusOutlined,
    BranchesOutlined,
    InfoCircleOutlined
} from '@ant-design/icons';
import DataflowService from '../../../services/DataflowService';
import MappingService from '../../../services/MappingService';
import DataTableService from '../../../services/DataTableService';


const { Content } = Layout;
const { Title, Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const NodeCard = ({ title, icon, status, onClick, isActive }) => (
    <Card
        hoverable
        onClick={onClick}
        style={{
            width: 200,
            borderColor: isActive ? '#1890ff' : '#f0f0f0',
            borderWidth: isActive ? 2 : 1,
            cursor: 'pointer'
        }}
        bodyStyle={{ padding: '12px 16px' }}
    >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            {icon}
            <Text>{title}</Text>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Space size={4}>
                <SettingOutlined style={{ fontSize: 12, color: '#8c8c8c' }} />
                <Text type="secondary" style={{ fontSize: 12 }}>Config</Text>
            </Space>
            {status === 'completed' && <CheckCircleOutlined style={{ color: '#52c41a' }} />}
        </div>
    </Card>
);

export default function DataflowEditor({
    dataflow = null,
    applicationId,
    resourcesSectionId,
    mappingsSectionId,
    onSave,
    onCancel,
    isEditing = false,
    onChange // Callback to notify parent of form changes
}) {
    const [name, setName] = useState(dataflow?.name || '');
    const [activeNode, setActiveNode] = useState('jobDetails');

    // Job Information state
    const [jobDescription, setJobDescription] = useState('');
    const [jobImpacts, setJobImpacts] = useState('');
    const [jobSeverity, setJobSeverity] = useState('Medium');
    const [chunkSize, setChunkSize] = useState('1000');
    const [isScheduled, setIsScheduled] = useState(true);

    // Source Config state
    const [resources, setResources] = useState([]);
    const [selectedResource, setSelectedResource] = useState(null);
    const [resourceTypeConfig, setResourceTypeConfig] = useState(null);
    const [sourceConfigValues, setSourceConfigValues] = useState({});
    const [loadingResourceType, setLoadingResourceType] = useState(false);
    const [loadingResources, setLoadingResources] = useState(false);

    // Target Config state
    const [selectedTargetResource, setSelectedTargetResource] = useState(null);
    const [targetResourceTypeConfig, setTargetResourceTypeConfig] = useState(null);
    const [targetConfigValues, setTargetConfigValues] = useState({});
    const [loadingTargetResourceType, setLoadingTargetResourceType] = useState(false);

    // Mappings state
    const [mappings, setMappings] = useState([]);
    const [loadingMappings, setLoadingMappings] = useState(false);
    const [selectedMapping, setSelectedMapping] = useState(null);
    const [isEditingMapping, setIsEditingMapping] = useState(false);
    const [editingMappingData, setEditingMappingData] = useState(null);

    // DataTables state
    const [dataTables, setDataTables] = useState([]);
    const [loadingDataTables, setLoadingDataTables] = useState(false);
    const [sourceIsDataTable, setSourceIsDataTable] = useState(false);
    const [targetIsDataTable, setTargetIsDataTable] = useState(false);

    // Track if component has finished initial load to prevent onChange during population
    const isInitializedRef = useRef(false);

    // Notify parent whenever form values change (but only after initial load)
    useEffect(() => {
        if (onChange && isInitializedRef.current) {
            onChange({
                jobName: name,
                jobDescription,
                impacts: jobImpacts,
                jobSeverity,
                chunkSize,
                mappingId: selectedMapping?.id,
                sourceConfig: selectedResource ? {
                    sourceId: selectedResource,
                    configFields: sourceConfigValues
                } : null,
                targetConfig: selectedTargetResource ? {
                    targetId: selectedTargetResource,
                    configFields: targetConfigValues
                } : null
            });
        }
    }, [name, jobDescription, jobImpacts, jobSeverity, chunkSize, selectedMapping, selectedResource, sourceConfigValues, selectedTargetResource, targetConfigValues, onChange]);

    // Reset activeNode to first step on mount
    useEffect(() => {
        console.log('[DataflowEditor] Component mounted, resetting activeNode to jobDetails');
        // Always start at the first step (Job Information)
        setActiveNode('jobDetails');
    }, []); // Empty dependency array - runs only on mount

    // Populate form fields when dataflow prop changes (when editing existing job)
    useEffect(() => {
        // Reset initialization flag when dataflow changes
        isInitializedRef.current = false;

        if (dataflow && isEditing) {
            // Populate job information
            setName(dataflow.jobName || '');
            setJobDescription(dataflow.jobDescription || '');
            setJobImpacts(dataflow.impacts || '');
            setJobSeverity(dataflow.jobSeverity || 'Medium');
            setChunkSize(dataflow.chunkSize?.toString() || '1000');
            setIsScheduled(dataflow.scheduled || false);

            // Populate source configuration
            if (dataflow.sourceConfig) {
                // Extract sourceId if it exists in the config
                const sourceId = dataflow.sourceConfig.sourceId;
                const sourceType = dataflow.sourceConfig.sourceType;
                if (sourceId) {
                    const isDataTable = sourceType === 'DATATABLE' || sourceId.startsWith('dt-');
                    const normalizedId = isDataTable && !sourceId.startsWith('dt-') ? `dt-${sourceId}` : sourceId;
                    setSelectedResource(normalizedId);
                    setSourceIsDataTable(isDataTable);
                }
                // Load configFields
                setSourceConfigValues(dataflow.sourceConfig.configFields || {});
            }

            // Populate mapping - fetch full details if we have a mappingId
            if (dataflow.mappingId && !selectedMapping) {
                // If mappingId is a string, fetch the full mapping details
                if (typeof dataflow.mappingId === 'string') {
                    MappingService.getMappingById(dataflow.mappingId)
                        .then(mappingDetails => {
                            setSelectedMapping(mappingDetails);
                        })
                        .catch(error => {
                            console.error('Error fetching mapping details:', error);
                            // Fallback to just the ID
                            setSelectedMapping(dataflow.mappingId);
                        });
                } else {
                    // Already a full object
                    setSelectedMapping(dataflow.mappingId);
                }
            }

            // Populate target configuration
            if (dataflow.targetConfig) {
                console.log('Populating target config:', dataflow.targetConfig);
                // Extract targetId if it exists in the config
                const targetId = dataflow.targetConfig.targetId;
                const targetType = dataflow.targetConfig.targetType;
                if (targetId) {
                    const isDataTable = targetType === 'DATATABLE' || targetId.startsWith('dt-');
                    const normalizedId = isDataTable && !targetId.startsWith('dt-') ? `dt-${targetId}` : targetId;
                    setSelectedTargetResource(normalizedId);
                    setTargetIsDataTable(isDataTable);
                }
                // Load configFields
                setTargetConfigValues(dataflow.targetConfig.configFields || {});
            } else {
                console.log('No target config found in dataflow:', dataflow);
            }

            // Mark as initialized after a short delay to ensure all state updates complete
            setTimeout(() => {
                isInitializedRef.current = true;
            }, 100);
        } else if (!dataflow) {
            // For new dataflows, mark as initialized immediately
            isInitializedRef.current = true;
        }
    }, [dataflow, isEditing]);

    // Fetch resources from backend on mount - always fetch to show full list
    useEffect(() => {
        if (!resourcesSectionId) return;

        const fetchResources = async () => {
            setLoadingResources(true);
            try {
                const resourcesData = await DataflowService.getResources(resourcesSectionId);

                const mappedResources = resourcesData.map(resource => ({
                    id: resource.id,
                    name: resource.resourceName || resource.name,
                    type: resource.resourceType || resource.type,
                    description: resource.description,
                    status: resource.status
                }));
                setResources(mappedResources);
            } catch (error) {
                console.error('Error fetching resources:', error);
            } finally {
                setLoadingResources(false);
            }
        };
        fetchResources();
    }, [resourcesSectionId]);

    // Fetch mappings from backend on mount - always fetch to show full list
    useEffect(() => {
        if (!mappingsSectionId) return;

        const fetchMappings = async () => {
            setLoadingMappings(true);
            try {
                const mappingsData = await MappingService.getMappingsByItemId(mappingsSectionId);

                const mappedMappings = mappingsData.map(mapping => ({
                    id: mapping.id,
                    name: mapping.mappingName,
                    isActive: mapping.isActive,
                    mappings: mapping.mappings,
                    createdAt: mapping.createdAt,
                    updatedAt: mapping.updatedAt
                }));
                setMappings(mappedMappings);
            } catch (error) {
                console.error('Error fetching mappings:', error);
            } finally {
                setLoadingMappings(false);
            }
        };
        fetchMappings();
    }, [mappingsSectionId]);

    // Fetch DataTables from backend on mount
    useEffect(() => {
        if (!applicationId) return;

        const fetchDataTables = async () => {
            setLoadingDataTables(true);
            try {
                const tables = await DataTableService.getDataTablesByApplicationId(applicationId);
                const mappingsData = Array.isArray(tables) ? tables : (tables.data || []);

                const mappedTables = mappingsData.map(m => ({
                    id: `dt-${m.datatableId}`, // Prefix to distinguish from resources
                    name: m.tableName || `Table ${m.datatableId.substring(0, 6)}`,
                    type: 'DataTable',
                    datatableId: m.datatableId
                }));
                setDataTables(mappedTables);
            } catch (error) {
                console.error('Error fetching data tables:', error);
            } finally {
                setLoadingDataTables(false);
            }
        };
        fetchDataTables();
    }, [applicationId]);

    // Fetch resource type config when resource is selected
    useEffect(() => {
        if (!selectedResource) {
            setResourceTypeConfig(null);
            setSourceConfigValues({});
            return;
        }

        // Clear old config immediately when resource changes
        setResourceTypeConfig(null);
        setSourceConfigValues({});

        const fetchResourceTypeConfig = async () => {
            setLoadingResourceType(true);
            try {
                // First get the resource details to get the type
                const resourceData = await DataflowService.getResourceById(selectedResource);

                if (resourceData) {
                    const resourceType = resourceData.type || resourceData.resourceType;

                    // Then fetch the resource type configuration
                    const configData = await DataflowService.getResourceTypeConfig(resourceType, 'source');

                    if (configData) {
                        setResourceTypeConfig(configData);

                        // Calculate defaults
                        const defaults = {};
                        configData.configFields?.forEach(field => {
                            defaults[field.name] = field.defaultValue || '';
                        });

                        // If we are editing and this is the original resource, merge saved values with defaults
                        if (isEditing && dataflow?.sourceConfig?.sourceId === selectedResource) {
                            const merged = { ...defaults, ...(dataflow.sourceConfig.configFields || {}) };
                            setSourceConfigValues(merged);
                        } else {
                            // Otherwise (new resource or not editing), use defaults
                            setSourceConfigValues(defaults);
                        }
                    }
                }
            } catch (error) {
                console.error('Error fetching resource type config:', error);
            } finally {
                setLoadingResourceType(false);
            }
        };

        fetchResourceTypeConfig();
    }, [selectedResource, isEditing, dataflow]);

    // Fetch target resource type config when target resource is selected
    useEffect(() => {
        if (!selectedTargetResource) {
            setTargetResourceTypeConfig(null);
            setTargetConfigValues({});
            return;
        }

        // Clear old config immediately when resource changes
        setTargetResourceTypeConfig(null);
        setTargetConfigValues({});

        const fetchTargetResourceTypeConfig = async () => {
            setLoadingTargetResourceType(true);
            try {
                // First get the resource details to get the type
                const resourceData = await DataflowService.getResourceById(selectedTargetResource);

                if (resourceData) {
                    const resourceType = resourceData.type || resourceData.resourceType;

                    // Then fetch the resource type configuration for target
                    const configData = await DataflowService.getResourceTypeConfig(resourceType, 'target');

                    if (configData) {
                        setTargetResourceTypeConfig(configData);

                        // Calculate defaults
                        const defaults = {};
                        configData.configFields?.forEach(field => {
                            defaults[field.name] = field.defaultValue || '';
                        });

                        // If we are editing and this is the original resource, merge saved values with defaults
                        if (isEditing && dataflow?.targetConfig?.targetId === selectedTargetResource) {
                            setTargetConfigValues({ ...defaults, ...(dataflow.targetConfig.configFields || {}) });
                        } else {
                            // Otherwise (new resource or not editing), use defaults
                            setTargetConfigValues(defaults);
                        }
                    }
                }
            } catch (error) {
                console.error('Error fetching target resource type config:', error);
            } finally {
                setLoadingTargetResourceType(false);
            }
        };

        fetchTargetResourceTypeConfig();
    }, [selectedTargetResource, isEditing, dataflow]);

    // Helper to render dynamic form field
    const renderDynamicField = (field, configValues, setConfigValues, isLoading) => {
        if (field.defaultValue) return null;

        const value = configValues[field.name] || '';
        const handleChange = (val) => {
            setConfigValues(prev => ({
                ...prev,
                [field.name]: val
            }));
        };

        const commonProps = {
            placeholder: field.placeholder || `Enter ${field.label}`,
            value: value,
            disabled: isLoading || !!field.defaultValue
        };

        let inputComponent;
        switch (field.type) {
            case 'number':
                inputComponent = (
                    <Input
                        {...commonProps}
                        type="number"
                        min={field.min}
                        max={field.max}
                        onChange={e => handleChange(e.target.value)}
                    />
                );
                break;
            case 'select':
                inputComponent = (
                    <Select
                        {...commonProps}
                        onChange={handleChange}
                        style={{ width: '100%' }}
                    >
                        {field.options?.map(opt => (
                            <Option key={opt.value} value={opt.value}>{opt.label}</Option>
                        ))}
                    </Select>
                );
                break;
            case 'textarea':
                inputComponent = (
                    <TextArea
                        {...commonProps}
                        rows={4}
                        onChange={e => handleChange(e.target.value)}
                    />
                );
                break;
            case 'password':
                inputComponent = (
                    <Input.Password
                        {...commonProps}
                        onChange={e => handleChange(e.target.value)}
                    />
                );
                break;
            default: // text
                inputComponent = (
                    <Input
                        {...commonProps}
                        pattern={field.pattern}
                        onChange={e => handleChange(e.target.value)}
                    />
                );
        }

        return (
            <div key={field.name}>
                <Text style={{ display: 'block', marginBottom: 8 }}>
                    {field.label} {field.required && '*'}
                </Text>
                {inputComponent}
                {field.helpText && (
                    <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 4 }}>
                        {field.helpText}
                    </Text>
                )}
            </div>
        );
    };

    // Mapping handlers
    const handleMappingSelect = async (mappingId) => {
        try {
            const mappingDetails = await MappingService.getMappingById(mappingId);
            setSelectedMapping(mappingDetails);
            setMappingName(mappingDetails.mappingName || '');

            // If the editor is currently open, update the editing data as well
            if (isEditingMapping) {
                setEditingMappingData(mappingDetails);
            }
        } catch (error) {
            console.error('Error fetching mapping details:', error);
            message.error('Failed to load mapping details');
        }
    };

    const handleMappingEdit = async () => {
        if (!selectedMapping) {
            message.warning('Please select a mapping first');
            return;
        }

        try {
            // Fetch full mapping details before editing
            const mappingDetails = await MappingService.getMappingById(selectedMapping.id);
            setEditingMappingData(mappingDetails);
            setIsEditingMapping(true);
        } catch (error) {
            console.error('Error fetching mapping for edit:', error);
            message.error('Failed to load mapping details');
        }
    };

    const handleMappingSave = async (mappingData) => {
        try {
            if (editingMappingData?.id) {
                // Update existing mapping
                await MappingService.updateMapping(editingMappingData.id, mappingData);
                message.success('Mapping updated successfully');

                // Refresh mappings list
                const mappingsData = await MappingService.getMappingsByItemId(mappingsSectionId);
                const mappedMappings = mappingsData.map(mapping => ({
                    id: mapping.id,
                    name: mapping.mappingName,
                    isActive: mapping.isActive,
                    mappings: mapping.mappings,
                    createdAt: mapping.createdAt,
                    updatedAt: mapping.updatedAt
                }));
                setMappings(mappedMappings);

                // Update selected mapping
                const updatedMapping = await MappingService.getMappingById(editingMappingData.id);
                setSelectedMapping(updatedMapping);
                setMappingName(updatedMapping.mappingName || '');
            }
            setIsEditingMapping(false);
            setEditingMappingData(null);
        } catch (error) {
            console.error('Error saving mapping:', error);
            message.error('Failed to save mapping');
        }
    };

    const handleMappingCancel = () => {
        setIsEditingMapping(false);
        setEditingMappingData(null);
    };

    const handleMappingNameChange = (mappingId, newName) => {
        // Update mapping name in the list
        setMappings(prev => prev.map(m =>
            m.id === mappingId ? { ...m, name: newName } : m
        ));

        // Update selected mapping name
        if (selectedMapping?.id === mappingId) {
            setSelectedMapping(prev => ({ ...prev, mappingName: newName }));
            setMappingName(newName);
        }
    };

    // Mapping Details state
    const [mappingName, setMappingName] = useState('');
    const [transformationType, setTransformationType] = useState('Field Mapping');
    const [sourceFields, setSourceFields] = useState('');
    const [destinationFields, setDestinationFields] = useState('');
    const [applyTransformations, setApplyTransformations] = useState(true);
    const [errorHandling, setErrorHandling] = useState('Skip Invalid Rows');

    // Target Config state
    const [writerType, setWriterType] = useState('PostgreSQL');
    const [writerConnectionString, setWriterConnectionString] = useState('');
    const [writerUsername, setWriterUsername] = useState('');
    const [writerPassword, setWriterPassword] = useState('');
    const [targetTable, setTargetTable] = useState('');
    const [writeMode, setWriteMode] = useState('Insert');
    const [writerBatchSize, setWriterBatchSize] = useState('500');
    const [commitInterval, setCommitInterval] = useState('100');
    const [preWriteSQL, setPreWriteSQL] = useState('');

    // Cron expression builder state
    const [cronExpression, setCronExpression] = useState('*/5 * * * *');

    const tabItems = [
        {
            key: 'jobDetails',
            label: 'Job Information',
            children: (
                <JobInfoSection
                    name={name}
                    setName={setName}
                    jobDescription={jobDescription}
                    setJobDescription={setJobDescription}
                    jobImpacts={jobImpacts}
                    setJobImpacts={setJobImpacts}
                    jobSeverity={jobSeverity}
                    setJobSeverity={setJobSeverity}
                    chunkSize={chunkSize}
                    setChunkSize={setChunkSize}
                    isEditing={isEditing}
                />
            )
        },
        {
            key: 'readerConfig',
            label: 'Source Config',
            children: (
                <SourceConfigSection
                    resources={resources}
                    dataTables={dataTables}
                    sourceIsDataTable={sourceIsDataTable}
                    setSourceIsDataTable={setSourceIsDataTable}
                    selectedResource={selectedResource}
                    setSelectedResource={setSelectedResource}
                    resourceTypeConfig={resourceTypeConfig}
                    loadingResourceType={loadingResourceType}
                    sourceConfigValues={sourceConfigValues}
                    setSourceConfigValues={setSourceConfigValues}
                    renderDynamicField={renderDynamicField}
                />
            )
        },
        {
            key: 'mappingDetails',
            label: 'Mapping Details',
            children: (
                <MappingSection
                    mappings={mappings}
                    loadingMappings={loadingMappings}
                    selectedMapping={selectedMapping}
                    handleMappingSelect={handleMappingSelect}
                    resources={resources}
                    handleMappingSave={handleMappingSave}
                    handleMappingNameChange={handleMappingNameChange}
                    setSelectedMapping={setSelectedMapping}
                    setIsEditingMapping={setIsEditingMapping}
                />
            )
        },
        {
            key: 'writerConfig',
            label: 'Target Config',
            children: (
                <TargetConfigSection
                    resources={resources}
                    dataTables={dataTables}
                    targetIsDataTable={targetIsDataTable}
                    setTargetIsDataTable={setTargetIsDataTable}
                    selectedTargetResource={selectedTargetResource}
                    setSelectedTargetResource={setSelectedTargetResource}
                    targetResourceTypeConfig={targetResourceTypeConfig}
                    loadingTargetResourceType={loadingTargetResourceType}
                    targetConfigValues={targetConfigValues}
                    setTargetConfigValues={setTargetConfigValues}
                    renderDynamicField={renderDynamicField}
                />
            )
        },
    ];

    // Stage configuration with colors and metadata
    const stages = [
        {
            key: 'jobDetails',
            title: 'Job Information',
            icon: <FileTextOutlined />,
            color: '#1890ff',
            description: 'Configure job settings'
        },
        {
            key: 'readerConfig',
            title: 'Source Config',
            icon: <DatabaseOutlined />,
            color: '#13c2c2',
            description: 'Configure data source'
        },
        {
            key: 'mappingDetails',
            title: 'Mapping Details',
            icon: <DeploymentUnitOutlined />,
            color: '#722ed1',
            description: 'Define transformations'
        },
        {
            key: 'writerConfig',
            title: 'Target Config',
            icon: <DatabaseOutlined />,
            color: '#52c41a',
            description: 'Configure data target'
        }
    ];

    const getStageStatus = (stageKey) => {
        // Simple logic - can be enhanced based on form validation
        if (stageKey === 'jobDetails' && name) return 'completed';
        if (stageKey === 'readerConfig' && selectedResource) return 'completed';
        if (stageKey === 'mappingDetails' && selectedMapping) return 'completed';
        if (stageKey === 'writerConfig' && selectedTargetResource) return 'completed';
        return activeNode === stageKey ? 'in-progress' : 'not-started';
    };

    const handleSave = (isUpdate = false) => {
        const payload = {
            jobDescription: jobDescription,
            impacts: jobImpacts,
            jobSeverity: jobSeverity,
            chunkSize: parseInt(chunkSize, 10),
            mappingId: selectedMapping?.id || selectedMapping,
            sourceConfig: {
                sourceId: selectedResource?.startsWith('dt-') ? selectedResource.substring(3) : selectedResource,
                sourceType: selectedResource?.startsWith('dt-') ? 'DATATABLE' : 'RESOURCE',
                configFields: sourceConfigValues
            },
            targetConfig: {
                targetId: selectedTargetResource?.startsWith('dt-') ? selectedTargetResource.substring(3) : selectedTargetResource,
                targetType: selectedTargetResource?.startsWith('dt-') ? 'DATATABLE' : 'RESOURCE',
                configFields: targetConfigValues
            }
        };

        // Only include jobName when creating new dataflow or updating
        // When publishing new version, exclude jobName so it inherits from parent
        if (!isEditing || isUpdate) {
            payload.jobName = name;
        }

        // Add parentJobId when publishing new version (not when updating)
        if (!isUpdate && dataflow?.parentJobId) {
            payload.parentJobId = dataflow.parentJobId;
        }

        // Pass both payload and mode (update vs publish)
        onSave(payload, isUpdate ? 'update' : 'publish');
    };

    const handlePublishNewVersion = () => {
        handleSave(false); // Publish new version
    };

    const handleUpdate = () => {
        handleSave(true); // Update existing version
    };

    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#f5f5f5' }}>
            {/* Horizontal Steps at Top */}
            <div style={{
                background: '#fafafa',
                borderBottom: '1px solid #f0f0f0',
                padding: '16px 24px'
            }}>
                <Steps
                    current={stages.findIndex(s => s.key === activeNode)}
                    onChange={(current) => setActiveNode(stages[current].key)}
                    direction="horizontal"
                    size="small"
                    items={stages.map((stage, index) => {
                        const item = {
                            title: <span style={{ fontSize: 12 }}>{stage.title}</span>,
                            description: <span style={{ fontSize: 11 }}>{stage.description}</span>,
                        };

                        // When editing, show numbers instead of checkmarks for completed steps
                        if (isEditing) {
                            item.icon = <span>{index + 1}</span>;
                        }

                        return item;
                    })}
                />
            </div>

            {/* Content Area Below */}
            <div style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                background: '#fff',
                overflow: 'hidden'
            }}>
                {/* Form Content */}
                <div style={{ flex: 1, overflow: 'auto', padding: '16px 24px' }}>
                    {tabItems.find(item => item.key === activeNode)?.children}
                </div>

                {/* Footer Actions */}
                <div style={{
                    padding: '12px 24px',
                    borderTop: '1px solid #f0f0f0',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: '#fafafa'
                }}>
                    <Button
                        size="middle"
                        disabled={stages.findIndex(s => s.key === activeNode) === 0}
                        onClick={() => {
                            const currentIndex = stages.findIndex(s => s.key === activeNode);
                            if (currentIndex > 0) {
                                setActiveNode(stages[currentIndex - 1].key);
                            }
                        }}
                        icon={<ArrowLeftOutlined />}
                    >
                        Previous
                    </Button>
                    {stages.findIndex(s => s.key === activeNode) < stages.length - 1 ? (
                        <Button
                            type="primary"
                            size="middle"
                            onClick={() => {
                                const currentIndex = stages.findIndex(s => s.key === activeNode);
                                setActiveNode(stages[currentIndex + 1].key);
                            }}
                            icon={<ArrowRightOutlined />}
                            iconPosition="end"
                        >
                            Next Step
                        </Button>
                    ) : (
                        <Text type="secondary" style={{ fontSize: 12 }}>
                            Use header buttons to save
                        </Text>
                    )}
                </div>
            </div>
        </div>
    );
}
