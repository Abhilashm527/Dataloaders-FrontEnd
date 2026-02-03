import React, { useState, useRef, useEffect } from 'react';
import CronBuilder from './CronBuilder';
import MappingEditor from '../Mappings/MappingEditor';
import { Layout, Typography, Button, Space, Card, Input, Tabs, Divider, Switch, Select, List, Empty, Spin, message } from 'antd';
import {
    ArrowRightOutlined,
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
    BranchesOutlined
} from '@ant-design/icons';
import DataflowService from '../../../services/DataflowService';
import MappingService from '../../../services/MappingService';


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
            <Text strong>{title}</Text>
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
    resourcesSectionId,
    mappingsSectionId,
    onSave,
    onCancel,
    isEditing = false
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

    // Fetch resources from backend on mount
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

    // Fetch mappings from backend on mount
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

    // Fetch resource type config when resource is selected
    useEffect(() => {
        if (!selectedResource) {
            setResourceTypeConfig(null);
            setSourceConfigValues({});
            return;
        }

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

                        // Initialize form values with default values
                        const initialValues = {};
                        configData.configFields?.forEach(field => {
                            initialValues[field.name] = field.defaultValue || '';
                        });
                        setSourceConfigValues(initialValues);
                    }
                }
            } catch (error) {
                console.error('Error fetching resource type config:', error);
            } finally {
                setLoadingResourceType(false);
            }
        };

        fetchResourceTypeConfig();
    }, [selectedResource]);

    // Fetch target resource type config when target resource is selected
    useEffect(() => {
        if (!selectedTargetResource) {
            setTargetResourceTypeConfig(null);
            setTargetConfigValues({});
            return;
        }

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

                        // Initialize form values with default values
                        const initialValues = {};
                        configData.configFields?.forEach(field => {
                            initialValues[field.name] = field.defaultValue || '';
                        });
                        setTargetConfigValues(initialValues);
                    }
                }
            } catch (error) {
                console.error('Error fetching target resource type config:', error);
            } finally {
                setLoadingTargetResourceType(false);
            }
        };

        fetchTargetResourceTypeConfig();
    }, [selectedTargetResource]);

    // Helper to render dynamic form field
    const renderDynamicField = (field, configValues, setConfigValues, isLoading) => {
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
            disabled: isLoading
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
                <Text strong style={{ display: 'block', marginBottom: 8 }}>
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
        } catch (error) {
            console.error('Error fetching mapping details:', error);
            message.error('Failed to load mapping details');
        }
    };

    const handleMappingEdit = () => {
        if (!selectedMapping) {
            message.warning('Please select a mapping first');
            return;
        }
        setEditingMappingData(selectedMapping);
        setIsEditingMapping(true);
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
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, padding: '16px 0' }}>
                    <div>
                        <Text strong style={{ display: 'block', marginBottom: 8 }}>* Job Name</Text>
                        <Input placeholder="Enter Job Name" value={name} onChange={e => setName(e.target.value)} />
                    </div>
                    <div>
                        <Text strong style={{ display: 'block', marginBottom: 8 }}>Job Description</Text>
                        <TextArea
                            placeholder="Add job details..."
                            rows={1}
                            value={jobDescription}
                            onChange={e => setJobDescription(e.target.value)}
                        />
                    </div>
                    <div>
                        <Text strong style={{ display: 'block', marginBottom: 8 }}>Job Impacts</Text>
                        <Input
                            placeholder="Enter Job Impacts"
                            value={jobImpacts}
                            onChange={e => setJobImpacts(e.target.value)}
                        />
                    </div>
                    <div>
                        <Text strong style={{ display: 'block', marginBottom: 8 }}>Job Severity</Text>
                        <Select
                            placeholder="Select Job Severity"
                            value={jobSeverity}
                            onChange={setJobSeverity}
                            style={{ width: '100%' }}
                        >
                            <Option value="Low">Low</Option>
                            <Option value="Medium">Medium</Option>
                            <Option value="High">High</Option>
                            <Option value="Critical">Critical</Option>
                        </Select>
                    </div>
                    <div>
                        <Text strong style={{ display: 'block', marginBottom: 8 }}>Chunk Size</Text>
                        <Input
                            placeholder="Enter Chunk Size"
                            type="number"
                            value={chunkSize}
                            onChange={e => setChunkSize(e.target.value)}
                        />
                    </div>
                    <div>
                        <Text strong style={{ display: 'block', marginBottom: 8 }}>Is Scheduled</Text>
                        <Switch
                            checked={isScheduled}
                            onChange={setIsScheduled}
                        />
                    </div>

                    <CronBuilder
                        value={cronExpression}
                        onChange={setCronExpression}
                    />
                </div>
            )
        },
        {
            key: 'readerConfig',
            label: 'Source Config',
            children: (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, padding: '16px 0' }}>
                    <div style={{ gridColumn: '1 / -1' }}>
                        <Text strong style={{ display: 'block', marginBottom: 8 }}>Select Resource *</Text>
                        <Select
                            placeholder="Choose a resource"
                            value={selectedResource}
                            onChange={setSelectedResource}
                            style={{ width: '100%' }}
                            showSearch
                            filterOption={(input, option) =>
                                option.children.toLowerCase().includes(input.toLowerCase())
                            }
                        >
                            {resources.map(resource => (
                                <Option key={resource.id} value={resource.id}>
                                    {resource.name} ({resource.type})
                                </Option>
                            ))}
                        </Select>
                    </div>

                    {loadingResourceType && (
                        <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '20px' }}>
                            <Text type="secondary">Loading configuration...</Text>
                        </div>
                    )}

                    {!loadingResourceType && resourceTypeConfig && resourceTypeConfig.configFields && (
                        <>
                            {resourceTypeConfig.configFields
                                .sort((a, b) => (a.order || 0) - (b.order || 0))
                                .map(field => renderDynamicField(field, sourceConfigValues, setSourceConfigValues, loadingResourceType))
                            }
                        </>
                    )}

                    {!loadingResourceType && selectedResource && !resourceTypeConfig && (
                        <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '20px' }}>
                            <Text type="secondary">No configuration fields available for this resource type.</Text>
                        </div>
                    )}

                    {!selectedResource && (
                        <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '20px' }}>
                            <Text type="secondary">Please select a resource to configure</Text>
                        </div>
                    )}
                </div>
            )
        },
        {
            key: 'mappingDetails',
            label: 'Mapping Details',
            children: (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, padding: '16px 0' }}>
                    <div>
                        <Text strong style={{ display: 'block', marginBottom: 8 }}>Mapping Name *</Text>
                        <Input
                            placeholder="Select or create mapping"
                            value={mappingName}
                            onChange={e => setMappingName(e.target.value)}
                        />
                    </div>
                    <div>
                        <Text strong style={{ display: 'block', marginBottom: 8 }}>Transformation Type</Text>
                        <Input
                            placeholder="Select type"
                            value={transformationType}
                            onChange={e => setTransformationType(e.target.value)}
                        />
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                        <Text strong style={{ display: 'block', marginBottom: 8 }}>Source Fields</Text>
                        <TextArea
                            placeholder="id, name, email, created_at"
                            rows={2}
                            value={sourceFields}
                            onChange={e => setSourceFields(e.target.value)}
                        />
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                        <Text strong style={{ display: 'block', marginBottom: 8 }}>Destination Fields</Text>
                        <TextArea
                            placeholder="user_id, full_name, email_address, registration_date"
                            rows={2}
                            value={destinationFields}
                            onChange={e => setDestinationFields(e.target.value)}
                        />
                    </div>
                    <div>
                        <Text strong style={{ display: 'block', marginBottom: 8 }}>Apply Transformations</Text>
                        <Switch
                            checked={applyTransformations}
                            onChange={setApplyTransformations}
                        />
                    </div>
                    <div>
                        <Text strong style={{ display: 'block', marginBottom: 8 }}>Error Handling</Text>
                        <Input
                            placeholder="Select error handling"
                            value={errorHandling}
                            onChange={e => setErrorHandling(e.target.value)}
                        />
                    </div>
                </div>
            )
        },
        {
            key: 'writerConfig',
            label: 'Target Config',
            children: (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, padding: '16px 0' }}>
                    <div style={{ gridColumn: '1 / -1' }}>
                        <Text strong style={{ display: 'block', marginBottom: 8 }}>Select Target Resource *</Text>
                        <Select
                            placeholder="Choose a target resource"
                            value={selectedTargetResource}
                            onChange={setSelectedTargetResource}
                            style={{ width: '100%' }}
                            showSearch
                            filterOption={(input, option) =>
                                option.children.toLowerCase().includes(input.toLowerCase())
                            }
                        >
                            {resources.map(resource => (
                                <Option key={resource.id} value={resource.id}>
                                    {resource.name} ({resource.type})
                                </Option>
                            ))}
                        </Select>
                    </div>

                    {loadingTargetResourceType && (
                        <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '20px' }}>
                            <Text type="secondary">Loading configuration...</Text>
                        </div>
                    )}

                    {!loadingTargetResourceType && targetResourceTypeConfig && targetResourceTypeConfig.configFields && (
                        <>
                            {targetResourceTypeConfig.configFields
                                .sort((a, b) => (a.order || 0) - (b.order || 0))
                                .map(field => renderDynamicField(field, targetConfigValues, setTargetConfigValues, loadingTargetResourceType))
                            }
                        </>
                    )}

                    {!loadingTargetResourceType && selectedTargetResource && !targetResourceTypeConfig && (
                        <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '20px' }}>
                            <Text type="secondary">No configuration fields available for this resource type.</Text>
                        </div>
                    )}

                    {!selectedTargetResource && (
                        <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '20px' }}>
                            <Text type="secondary">Please select a target resource to configure</Text>
                        </div>
                    )}
                </div>
            )
        }
    ];

    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#f5f5f5' }}>
            {/* Header */}
            <div style={{
                padding: '16px 24px',
                borderBottom: '1px solid #f0f0f0',
                background: '#fff',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <div>
                    <Title level={4} style={{ margin: 0, marginBottom: 4 }}>
                        {dataflow?.name || 'New Dataflow'}
                    </Title>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                        Configure data extraction, transformation, and loading workflow
                    </Text>
                </div>
                <Space>
                    <Button onClick={() => onCancel(false)}>Cancel</Button>
                    <Button type="primary" icon={<SaveOutlined />} onClick={() => onSave({})}>
                        Save
                    </Button>
                </Space>
            </div>

            {/* Canvas Area - 20% */}
            <div style={{
                height: '20%',
                overflow: 'auto',
                padding: 40,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                background: '#fafafa',
                borderBottom: '1px solid #f0f0f0'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>

                    {/* Job Details */}
                    <NodeCard
                        title="Job Details"
                        icon={<FileTextOutlined style={{ color: '#1890ff' }} />}
                        isActive={activeNode === 'jobDetails'}
                        onClick={() => setActiveNode('jobDetails')}
                        status="completed"
                    />

                    {/* Connection Line */}
                    <div style={{ width: 60, height: 2, background: '#d9d9d9' }} />

                    {/* Reader Config */}
                    <NodeCard
                        title="Source Config"
                        icon={<DatabaseOutlined style={{ color: '#1890ff' }} />}
                        isActive={activeNode === 'readerConfig'}
                        onClick={() => setActiveNode('readerConfig')}
                    />

                    {/* Connection Line */}
                    <div style={{ width: 60, height: 2, background: '#d9d9d9' }} />

                    {/* Mapping Details */}
                    <NodeCard
                        title="Mapping Details"
                        icon={<DeploymentUnitOutlined style={{ color: '#722ed1' }} />}
                        isActive={activeNode === 'mappingDetails'}
                        onClick={() => setActiveNode('mappingDetails')}
                    />

                    {/* Connection Line */}
                    <div style={{ width: 60, height: 2, background: '#d9d9d9' }} />

                    {/* Writer Config */}
                    <NodeCard
                        title="Target Config"
                        icon={<DatabaseOutlined style={{ color: '#1890ff' }} />}
                        isActive={activeNode === 'writerConfig'}
                        onClick={() => setActiveNode('writerConfig')}
                    />

                </div>
            </div>

            {/* Configuration Panel - 80% */}
            <div style={{
                height: '80%',
                background: '#fff',
                overflow: 'auto',
                display: 'flex',
                flexDirection: 'column'
            }}>
                <div style={{ flex: 1, overflow: 'auto' }}>
                    <Tabs
                        activeKey={activeNode}
                        onChange={setActiveNode}
                        items={tabItems}
                        style={{ padding: '0 24px' }}
                    />
                </div>

                <div style={{
                    padding: '12px 24px',
                    borderTop: '1px solid #f0f0f0',
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: 8
                }}>
                    <Button>Save</Button>
                    <Button type="primary">Save & Next</Button>
                </div>
            </div>
        </div>
    );
}
