import React, { useState, useEffect } from 'react';
import {
    Layout,
    Row,
    Col,
    Select,
    Table,
    Input,
    Button,
    Space,
    Typography,
    Divider,
    Tooltip,
    Card,
    Empty,
    Modal,
    Checkbox,
    Spin,
    message,
    Tag
} from 'antd';
import {
    PlusOutlined,
    DeleteOutlined,
    EditOutlined,
    CheckCircleFilled,
    ExclamationCircleFilled,
    CodeOutlined,
    FunctionOutlined,
    UndoOutlined,
    ClearOutlined,
    CopyOutlined
} from '@ant-design/icons';
import MappingService from '../../../services/MappingService';

const { Content, Sider } = Layout;
const { Text, Title } = Typography;
const { Search } = Input;
const { Option } = Select;

export default function MappingEditor({
    mapping,
    resources = [],
    onSave,
    onCancel,
    onNameChange, // Callback when name changes
    loading,
    mappingId, // Use mappingId to load a specific mapping
    isEditing: isEditingProp, // Receive isEditing from parent
    hideDelete = false, // Hide delete button
    compact = false // Use compact/minimal styling
}) {
    const [name, setName] = useState(mapping?.name || '');
    const [description, setDescription] = useState(mapping?.description || '');
    const [sourceId, setSourceId] = useState(mapping?.sourceId || null);
    const [destinationId, setDestinationId] = useState(mapping?.destinationId || null);
    const [loadingMappings, setLoadingMappings] = useState(false);

    // Mappings state: Array of { sourceField, sourceType, destinationField, destinationType }
    const [fieldMappings, setFieldMappings] = useState([]);

    // Available fields based on selected resources
    const [sourceFields, setSourceFields] = useState([]);
    const [destinationFields, setDestinationFields] = useState([]);
    const [selectedRowKeys, setSelectedRowKeys] = useState([]);
    const [isEditing, setIsEditing] = useState(isEditingProp !== undefined ? isEditingProp : !mappingId);
    const [hasDraft, setHasDraft] = useState(false);
    const initialState = React.useRef(null);

    // Check if this is a temporary/new mapping
    const isNewMapping = !mappingId || mappingId?.toString().startsWith('temp_') || mapping?.isTemp;

    // Transform API data to UI format
    // API: name/type = SOURCE, MAP_STRING/NEW_TYPE = DESTINATION
    const transformApiToUi = (apiMappings) => {
        return apiMappings.map(item => ({
            sourceField: item.name || '',
            sourceType: item.type || 'string',
            destinationField: item.processors?.extract?.MAP_STRING || item.name || '',
            destinationType: item.processors?.convertType?.NEW_TYPE || item.type || 'string'
        }));
    };

    // Transform UI data to API format
    // UI: sourceField/sourceType → API: name/type
    // UI: destinationField/destinationType → API: MAP_STRING/NEW_TYPE
    const transformUiToApi = (uiMappings) => {
        return uiMappings.map(item => {
            const apiItem = {
                name: item.sourceField,
                type: item.sourceType
            };

            // Only add processors if destination is different from source
            if (item.sourceField !== item.destinationField || item.sourceType !== item.destinationType) {
                apiItem.processors = {
                    extract: {
                        PRIORITY: 1,
                        MAP_STRING: item.destinationField
                    },
                    convertType: {
                        PRIORITY: 2,
                        NEW_TYPE: item.destinationType
                    }
                };
            }

            return apiItem;
        });
    };

    // Draft key based on mapping ID
    const draftKey = `mapping_draft_${mappingId || 'new'}`;

    // Sync isEditing with prop
    useEffect(() => {
        if (isEditingProp !== undefined) {
            setIsEditing(isEditingProp);
        }
    }, [isEditingProp]);

    const loadedMappingId = React.useRef(null);

    // Load existing mapping by ID or reset for creation
    useEffect(() => {
        const loadOrResetMapping = async () => {
            // Check if this is a temp/new mapping
            const isTempMapping = mappingId?.toString().startsWith('temp_') || mapping?.isTemp;

            // Reset state immediately to avoid showing stale data
            setName('');
            setDescription('');
            setSourceId(null);
            setDestinationId(null);
            setFieldMappings([]);
            setSelectedRowKeys([]);

            // Reset loaded mapping ID until we finish loading
            loadedMappingId.current = null;

            // Initialize initialState for new mapping
            initialState.current = {
                name: '',
                description: '',
                sourceId: null,
                destinationId: null,
                fieldMappings: []
            };

            // If it's a new/temp mapping, we default to editing mode
            // If it's an existing mapping, we start in view mode unless we find a draft
            let shouldBeEditing = !mappingId || isTempMapping;

            setLoadingMappings(true);
            try {
                // Load specific mapping by ID if provided and it's not a temp mapping
                if (mappingId && !isTempMapping) {
                    const mappingData = await MappingService.getMappingById(mappingId);
                    console.log('Loaded mapping:', mappingData);

                    if (mappingData) {
                        const loadedName = mappingData.mappingName || '';
                        const loadedDesc = mappingData.description || '';
                        const loadedSourceId = mappingData.sourceId || null;
                        const loadedDestId = mappingData.destinationId || null;
                        const loadedMappings = mappingData.mappings && mappingData.mappings.length > 0
                            ? transformApiToUi(mappingData.mappings)
                            : [];

                        // Set state
                        setName(loadedName);
                        setDescription(loadedDesc);
                        setSourceId(loadedSourceId);
                        setDestinationId(loadedDestId);
                        setFieldMappings(loadedMappings);

                        // Set initial state for comparison
                        initialState.current = {
                            name: loadedName,
                            description: loadedDesc,
                            sourceId: loadedSourceId,
                            destinationId: loadedDestId,
                            fieldMappings: loadedMappings
                        };

                        // Mark this mapping ID as loaded
                        loadedMappingId.current = mappingId;
                    }
                } else if (isTempMapping && mapping) {
                    // For temp mappings, load from the mapping prop
                    setName(mapping.name || 'New Mapping');
                    setDescription(mapping.description || '');
                    setSourceId(mapping.sourceId || null);
                    setDestinationId(mapping.destinationId || null);
                    setFieldMappings(mapping.mappings || []);

                    initialState.current = {
                        name: mapping.name || 'New Mapping',
                        description: mapping.description || '',
                        sourceId: mapping.sourceId || null,
                        destinationId: mapping.destinationId || null,
                        fieldMappings: mapping.mappings || []
                    };

                    // Mark this mapping ID as loaded
                    loadedMappingId.current = mappingId;
                }

                // Check for draft
                const savedDraft = localStorage.getItem(draftKey);
                if (savedDraft) {
                    try {
                        const draftData = JSON.parse(savedDraft);

                        setName(draftData.name || '');
                        setDescription(draftData.description || '');
                        setSourceId(draftData.sourceId || null);
                        setDestinationId(draftData.destinationId || null);
                        setFieldMappings(draftData.fieldMappings || []);

                        shouldBeEditing = true;
                        setHasDraft(true);

                        // Draft is also valid for this mapping ID
                        loadedMappingId.current = mappingId;
                    } catch (e) {
                        console.error('Failed to parse draft', e);
                    }
                }
            } catch (error) {
                console.error('Error loading mapping:', error);
            } finally {
                setIsEditing(shouldBeEditing);
                setLoadingMappings(false);
            }
        };

        loadOrResetMapping();
    }, [mappingId, draftKey]);

    // Save draft when state changes
    useEffect(() => {
        if (!isEditing || loadingMappings || !initialState.current) return;

        const saveDraft = () => {
            const currentState = {
                name,
                description,
                sourceId,
                destinationId,
                fieldMappings
            };

            // Check if state has changed from initial
            const hasChanged = JSON.stringify(currentState) !== JSON.stringify(initialState.current);

            if (hasChanged) {
                const draftData = {
                    ...currentState,
                    timestamp: Date.now()
                };
                localStorage.setItem(draftKey, JSON.stringify(draftData));
                setHasDraft(true);

                // Notify other components about the draft update
                window.dispatchEvent(new CustomEvent('mapping-draft-updated', {
                    detail: { mappingId: mappingId || 'new', hasDraft: true }
                }));
            } else {
                // If state matches initial, clear draft if it exists (e.g. user reverted changes manually)
                if (hasDraft) {
                    localStorage.removeItem(draftKey);
                    setHasDraft(false);
                    window.dispatchEvent(new CustomEvent('mapping-draft-updated', {
                        detail: { mappingId: mappingId || 'new', hasDraft: false }
                    }));
                }
            }
        };

        const timeoutId = setTimeout(saveDraft, 500); // Debounce
        return () => clearTimeout(timeoutId);
    }, [name, description, sourceId, destinationId, fieldMappings, isEditing, loadingMappings, draftKey, hasDraft]);





    const handleReset = async () => {
        Modal.confirm({
            title: 'Reset Changes?',
            content: 'Are you sure you want to discard your draft and reset to the original mapping? All unsaved changes will be lost.',
            okText: 'Reset',
            okType: 'danger',
            cancelText: 'Cancel',
            onOk: async () => {
                // Clear draft
                localStorage.removeItem(draftKey);
                setHasDraft(false);
                window.dispatchEvent(new CustomEvent('mapping-draft-updated', {
                    detail: { mappingId: mappingId || 'new', hasDraft: false }
                }));

                // Reload original data
                setLoadingMappings(true);
                try {
                    if (mappingId) {
                        const mappingData = await MappingService.getMappingById(mappingId);
                        if (mappingData) {
                            const loadedName = mappingData.mappingName || '';
                            const loadedDesc = mappingData.description || '';
                            const loadedSourceId = mappingData.sourceId || null;
                            const loadedDestId = mappingData.destinationId || null;
                            const loadedMappings = mappingData.mappings && mappingData.mappings.length > 0
                                ? transformApiToUi(mappingData.mappings)
                                : [];

                            setName(loadedName);
                            setDescription(loadedDesc);
                            setSourceId(loadedSourceId);
                            setDestinationId(loadedDestId);
                            setFieldMappings(loadedMappings);

                            // Reset initial state
                            initialState.current = {
                                name: loadedName,
                                description: loadedDesc,
                                sourceId: loadedSourceId,
                                destinationId: loadedDestId,
                                fieldMappings: loadedMappings
                            };
                        }
                    } else {
                        // Reset for new mapping
                        setName('');
                        setDescription('');
                        setSourceId(null);
                        setDestinationId(null);
                        setFieldMappings([]);

                        initialState.current = {
                            name: '',
                            description: '',
                            sourceId: null,
                            destinationId: null,
                            fieldMappings: []
                        };
                    }
                    message.success('Reset to original version');
                    setIsEditing(false); // Exit edit mode
                } catch (error) {
                    console.error('Error resetting mapping:', error);
                    message.error('Failed to reset to original version');
                } finally {
                    setLoadingMappings(false);
                }
            }
        });
    };



    // Load fields when source/destination changes
    useEffect(() => {
        if (sourceId) {
            const source = resources.find(r => r.id === sourceId);
            if (source && source.configuration?.fields) {
                setSourceFields(source.configuration.fields);
            } else {
                // Fallback or fetch fields if not in configuration
                setSourceFields([]);
            }
        } else {
            setSourceFields([]);
        }
    }, [sourceId, resources]);

    useEffect(() => {
        if (destinationId) {
            const dest = resources.find(r => r.id === destinationId);
            if (dest && dest.configuration?.fields) {
                setDestinationFields(dest.configuration.fields);
            } else {
                setDestinationFields([]);
            }
        } else {
            setDestinationFields([]);
        }
    }, [destinationId, resources]);

    // Auto-map fields with same names
    const handleAutoMap = () => {
        const newMappings = [...fieldMappings];

        sourceFields.forEach(sField => {
            const dField = destinationFields.find(d => d.name === sField.name);
            if (dField) {
                // Check if already mapped
                const exists = newMappings.find(m => m.destinationField === dField.name);
                if (!exists) {
                    newMappings.push({
                        sourceField: sField.name,
                        destinationField: dField.name,
                        expression: `source.${sField.name}`,
                        type: 'Direct'
                    });
                }
            }
        });

        setFieldMappings(newMappings);
    };

    const handleClearMappings = () => {
        Modal.confirm({
            title: 'Clear All Mappings?',
            content: 'Are you sure you want to clear all field mappings? This action cannot be undone.',
            okText: 'Yes, Clear All',
            okType: 'danger',
            cancelText: 'Cancel',
            onOk() {
                setFieldMappings([]);
                setSelectedRowKeys([]); // Clear checkbox selections
            },
        });
    };

    const handleAddMapping = () => {
        setFieldMappings([
            ...fieldMappings,
            { sourceField: '', destinationField: '', expression: '', type: 'Custom' }
        ]);
    };

    const handleRemoveMapping = (index) => {
        const newMappings = [...fieldMappings];
        newMappings.splice(index, 1);
        setFieldMappings(newMappings);
    };

    const updateMapping = (index, field, value) => {
        const newMappings = [...fieldMappings];
        newMappings[index] = { ...newMappings[index], [field]: value };
        setFieldMappings(newMappings);
    };

    const columns = [
        {
            title: 'Source',
            dataIndex: 'sourceField',
            key: 'sourceField',
            width: '20%',
            render: (text, record, index) => (
                <Input
                    style={{ width: '100%' }}
                    placeholder="Source field"
                    value={text}
                    onChange={(e) => updateMapping(index, 'sourceField', e.target.value)}
                    disabled={!isEditing}
                />
            )
        },
        {
            title: 'Type',
            dataIndex: 'type',
            key: 'type',
            width: '12%',
            render: (text, record, index) => (
                <Select
                    style={{ width: '100%' }}
                    placeholder="Type"
                    value={text || 'String'}
                    onChange={(val) => updateMapping(index, 'type', val)}
                    disabled={!isEditing}
                >
                    <Option value="String">String</Option>
                    <Option value="Number">Number</Option>
                    <Option value="Boolean">Boolean</Option>
                    <Option value="Date">Date</Option>
                    <Option value="Object">Object</Option>
                    <Option value="Array">Array</Option>
                </Select>
            )
        },
        {
            title: '',
            key: 'arrow',
            width: '5%',
            align: 'center',
            render: () => <span style={{ color: '#bfbfbf' }}>→</span>
        },
        {
            title: 'Destination',
            dataIndex: 'destinationField',
            key: 'destinationField',
            width: '20%',
            render: (text, record, index) => (
                <Input
                    style={{ width: '100%' }}
                    placeholder="Dest field"
                    value={text}
                    onChange={(e) => updateMapping(index, 'destinationField', e.target.value)}
                    disabled={!isEditing}
                />
            )
        },
        {
            title: 'Type',
            key: 'destType',
            width: '12%',
            render: (text, record, index) => (
                <Select
                    style={{ width: '100%' }}
                    placeholder="Type"
                    value={record.destType || 'String'}
                    onChange={(val) => updateMapping(index, 'destType', val)}
                    disabled={!isEditing}
                >
                    <Option value="String">String</Option>
                    <Option value="Number">Number</Option>
                    <Option value="Boolean">Boolean</Option>
                    <Option value="Date">Date</Option>
                    <Option value="Object">Object</Option>
                    <Option value="Array">Array</Option>
                </Select>
            )
        },

        {
            title: 'Actions',
            key: 'actions',
            width: '10%',
            align: 'center',
            render: (_, record, index) => (
                <Space>
                    <Button
                        type="text"
                        icon={<FunctionOutlined />}
                        onClick={() => console.log('Functions clicked for row:', index)}
                        size="small"
                        title="Functions"
                        disabled={!isEditing}
                    />
                    <Button
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => handleRemoveMapping(index)}
                        size="small"
                        title="Delete"
                        disabled={!isEditing}
                    />
                    {record.status === 'success' && <CheckCircleFilled style={{ color: '#52c41a', fontSize: 16 }} />}
                    {record.status === 'error' && <ExclamationCircleFilled style={{ color: '#ff4d4f', fontSize: 16 }} />}
                    {record.status === 'loading' && <span style={{ color: '#d9d9d9' }}>⟳</span>}
                </Space>
            )
        }
    ];

    const rowSelection = {
        selectedRowKeys,
        onChange: (selectedKeys) => {
            setSelectedRowKeys(selectedKeys);
        },
        columnWidth: 10,
    };

    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', flex: 1 }}>
            <style>
                {`
                    .narrow-checkbox-table .ant-table-selection-column {
                        width: 40px !important;
                        min-width: 40px !important;
                        max-width: 40px !important;
                        padding: 4px 8px !important;
                    }
                    .narrow-checkbox-table .ant-table-thead > tr > th.ant-table-selection-column {
                        width: 40px !important;
                        min-width: 40px !important;
                        max-width: 40px !important;
                    }
                    .narrow-checkbox-table .ant-table-tbody > tr > td.ant-table-selection-column {
                        width: 40px !important;
                        min-width: 40px !important;
                        max-width: 40px !important;
                    }
                    .narrow-checkbox-table table col.ant-table-selection-col {
                        width: 40px !important;
                        min-width: 40px !important;
                    }
                    .narrow-checkbox-table .ant-checkbox-wrapper {
                        margin: 0 !important;
                    }
                    .function-btn:hover {
                        background-color: #e6f7ff !important;
                    }
                    
                    /* Make disabled inputs and selects look the same as enabled */
                    .ant-input[disabled],
                    .ant-select-disabled.ant-select:not(.ant-select-customize-input) .ant-select-selector {
                        color: rgba(0, 0, 0, 0.88) !important;
                        background-color: #ffffff !important;
                        border-color: #d9d9d9 !important;
                        cursor: default !important;
                    }
                    
                    .ant-select-disabled.ant-select:not(.ant-select-customize-input) .ant-select-arrow {
                        color: rgba(0, 0, 0, 0.25) !important;
                    }
                    
                    .ant-input[disabled]:hover,
                    .ant-select-disabled.ant-select:not(.ant-select-customize-input):hover .ant-select-selector {
                        border-color: #d9d9d9 !important;
                    }
                `}
            </style>
            {/* Header - Title and Actions */}
            <div style={{
                padding: compact ? '12px 16px' : '16px 24px',
                borderBottom: '1px solid #f0f0f0',
                background: '#fff',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <div>
                    <Title level={4} style={{ margin: 0, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
                        {isNewMapping ? 'Create New Mapping' : isEditing ? 'Edit Mapping' : 'Mapping'}
                        {isEditing && hasDraft && (
                            <Tag color="orange" style={{ fontSize: 10, lineHeight: '16px', margin: 0 }}>Drafted</Tag>
                        )}
                    </Title>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                        Configure data transformation between source and destination
                    </Text>
                </div>
                <Space>
                    {!isEditing && !hideDelete && (
                        <>
                            <Button
                                danger
                                icon={<DeleteOutlined />}
                                onClick={() => {
                                    onCancel(true); // Pass true to indicate delete
                                }}
                            >
                                Delete
                            </Button>
                        </>
                    )}
                    {!isEditing && mappingId && (
                        <Button type="primary" icon={<EditOutlined />} onClick={() => setIsEditing(true)}>Edit</Button>
                    )}
                    {isEditing && (
                        <>
                            <Button
                                danger
                                onClick={() => {
                                    // Restore original state
                                    if (initialState.current) {
                                        setName(initialState.current.name);
                                        setDescription(initialState.current.description);
                                        setSourceId(initialState.current.sourceId);
                                        setDestinationId(initialState.current.destinationId);
                                        setFieldMappings(initialState.current.fieldMappings);
                                    }

                                    setIsEditing(false);
                                    localStorage.removeItem(draftKey); // Clear draft on cancel
                                    setHasDraft(false);
                                    window.dispatchEvent(new CustomEvent('mapping-draft-updated', {
                                        detail: { mappingId: mappingId || 'new', hasDraft: false }
                                    }));
                                }}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="primary"
                                onClick={async () => {
                                    const apiMappings = transformUiToApi(fieldMappings);
                                    await onSave({
                                        mappingName: name,
                                        name,
                                        description,
                                        sourceId,
                                        destinationId,
                                        mappings: apiMappings
                                    });
                                    localStorage.removeItem(draftKey); // Clear draft on save
                                    setHasDraft(false);
                                    window.dispatchEvent(new CustomEvent('mapping-draft-updated', {
                                        detail: { mappingId: mappingId || 'new', hasDraft: false }
                                    }));
                                    setIsEditing(false);
                                }}
                                disabled={!name}
                            >
                                {isNewMapping ? 'Create Mapping' : 'Save Changes'}
                            </Button>
                        </>
                    )}
                </Space>
            </div>

            {/* Configuration Section */}
            <Spin spinning={loadingMappings} tip="Loading mapping...">
                <div style={{ padding: '16px 24px', borderBottom: '1px solid #f0f0f0', background: '#fafafa' }}>
                    <div style={{ marginBottom: 4 }}>
                        <Text strong style={{ fontSize: 12 }}>Mapping Name</Text>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <Input
                            style={{ width: '400px' }}
                            placeholder="Enter mapping name"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            disabled={!isEditing}
                        />
                        {isEditing && (
                            <div style={{ display: 'flex', gap: 8 }}>
                                <Button
                                    icon={<PlusOutlined />}
                                    onClick={handleAddMapping}
                                    style={{ color: '#1890ff', borderColor: '#1890ff' }}
                                >
                                    Add Column
                                </Button>
                                <Button
                                    icon={<ClearOutlined />}
                                    onClick={handleClearMappings}
                                    disabled={fieldMappings.length === 0}
                                    style={fieldMappings.length === 0 ? {} : { color: '#ff4d4f', borderColor: '#ff4d4f' }}
                                >
                                    Clear
                                </Button>
                                {hasDraft && (
                                    <Button
                                        icon={<UndoOutlined />}
                                        onClick={handleReset}
                                        style={{ color: '#fa8c16', borderColor: '#fa8c16' }}
                                    >
                                        Reset
                                    </Button>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Toolbar Removed - moved to header */}

                {/* Description */}
                <div style={{ padding: '12px 16px', background: '#fff', borderBottom: '1px solid #f0f0f0' }}>
                    <Text style={{ fontSize: 13, color: '#595959' }}>Choose how source and destination columns are mapped</Text>
                </div>

                {/* Main Content */}
                <Layout style={{ flex: 1, background: '#fff' }}>
                    <Content style={{ padding: 0, overflow: 'auto' }}>
                        {/* Custom Table */}
                        <div style={{ width: '100%' }}>
                            {/* Table Header */}
                            <div style={{
                                display: 'flex',
                                background: '#fafafa',
                                borderBottom: '2px solid #d9d9d9',
                                borderTop: '1px solid #f0f0f0',
                                padding: '12px 0',
                                fontWeight: 600,
                                fontSize: 13,
                                color: '#262626',
                                position: 'sticky',
                                top: 0,
                                zIndex: 10
                            }}>
                                <div style={{
                                    width: 40,
                                    padding: '0 8px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    borderRight: '1px solid #d9d9d9'
                                }}>
                                    <Checkbox
                                        checked={selectedRowKeys.length === fieldMappings.length && fieldMappings.length > 0}
                                        disabled={!isEditing}
                                        onChange={(e) => {
                                            if (e.target.checked) {
                                                setSelectedRowKeys(fieldMappings.map((_, i) => i));
                                            } else {
                                                setSelectedRowKeys([]);
                                            }
                                        }}
                                    />
                                </div>
                                <div style={{
                                    flex: 1,
                                    padding: '0 12px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    borderRight: '1px solid #d9d9d9'
                                }}>
                                    <Text strong style={{ fontSize: 13 }}>Source</Text>
                                </div>
                                <div style={{
                                    width: 140,
                                    padding: '0 12px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    borderRight: '1px solid #d9d9d9'
                                }}>
                                    <Text strong style={{ fontSize: 13 }}>Type</Text>
                                </div>
                                <div style={{
                                    width: 60,
                                    padding: '0 8px',
                                    textAlign: 'center',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    <Text style={{ fontSize: 18, color: '#262626', fontWeight: 500 }}>→</Text>
                                </div>
                                <div style={{
                                    flex: 1,
                                    padding: '0 12px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    borderLeft: '1px solid #d9d9d9',
                                    borderRight: '1px solid #d9d9d9'
                                }}>
                                    <Text strong style={{ fontSize: 13 }}>Destination</Text>
                                </div>
                                <div style={{
                                    width: 140,
                                    padding: '0 12px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    borderRight: '1px solid #d9d9d9'
                                }}>
                                    <Text strong style={{ fontSize: 13 }}>Type</Text>
                                </div>
                                <div style={{
                                    width: 100,
                                    padding: '0 12px',
                                    textAlign: 'center',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    <Text strong style={{ fontSize: 13 }}>Actions</Text>
                                </div>
                            </div>

                            {/* Table Body */}
                            {fieldMappings.length === 0 ? (
                                <div style={{ padding: '40px', textAlign: 'center', color: '#999' }}>
                                    No mappings defined
                                </div>
                            ) : (
                                fieldMappings.map((record, index) => (
                                    <div
                                        key={index}
                                        style={{
                                            display: 'flex',
                                            borderBottom: '1px solid #f0f0f0',
                                            padding: '4px 0',
                                            background: selectedRowKeys.includes(index) ? '#e6f7ff' : '#fff',
                                            alignItems: 'center'
                                        }}
                                    >
                                        <div style={{ width: 40, padding: '0 8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <Checkbox
                                                checked={selectedRowKeys.includes(index)}
                                                disabled={!isEditing}
                                                onChange={(e) => {
                                                    if (e.target.checked) {
                                                        setSelectedRowKeys([...selectedRowKeys, index]);
                                                    } else {
                                                        setSelectedRowKeys(selectedRowKeys.filter(k => k !== index));
                                                    }
                                                }}
                                            />
                                        </div>
                                        <div style={{ flex: 1, padding: '0 8px' }}>
                                            <Input
                                                style={{ width: '100%' }}
                                                placeholder="Source field"
                                                value={record.sourceField}
                                                onChange={(e) => updateMapping(index, 'sourceField', e.target.value)}
                                                disabled={!isEditing}
                                            />
                                        </div>
                                        <div style={{ width: 140, padding: '0 8px' }}>
                                            <Select
                                                style={{ width: '100%' }}
                                                placeholder="Type"
                                                value={record.sourceType}
                                                onChange={(value) => updateMapping(index, 'sourceType', value)}
                                                disabled={!isEditing}
                                            >
                                                <Option value="String">String</Option>
                                                <Option value="Number">Number</Option>
                                                <Option value="Boolean">Boolean</Option>
                                                <Option value="Date">Date</Option>
                                                <Option value="Object">Object</Option>
                                                <Option value="Array">Array</Option>
                                            </Select>
                                        </div>
                                        <div style={{ width: 60, padding: '0 8px', textAlign: 'center', fontSize: 18, color: '#262626' }}>→</div>
                                        <div style={{ flex: 1, padding: '0 8px' }}>
                                            <Input
                                                style={{ width: '100%' }}
                                                placeholder="Destination field"
                                                value={record.destinationField}
                                                onChange={(e) => updateMapping(index, 'destinationField', e.target.value)}
                                                disabled={!isEditing}
                                            />
                                        </div>
                                        <div style={{ width: 140, padding: '0 8px' }}>
                                            <Select
                                                style={{ width: '100%' }}
                                                placeholder="Type"
                                                value={record.destinationType}
                                                onChange={(value) => updateMapping(index, 'destinationType', value)}
                                                disabled={!isEditing}
                                            >
                                                <Option value="String">String</Option>
                                                <Option value="Number">Number</Option>
                                                <Option value="Boolean">Boolean</Option>
                                                <Option value="Date">Date</Option>
                                                <Option value="Object">Object</Option>
                                                <Option value="Array">Array</Option>
                                            </Select>
                                        </div>
                                        <div style={{ width: 100, padding: '0 8px', textAlign: 'center' }}>
                                            <Space size="small">
                                                <Button
                                                    type="text"
                                                    icon={<CopyOutlined />}
                                                    onClick={() => {
                                                        console.log('Copy button clicked for row:', index);
                                                        console.log('Source values:', record.sourceField, record.sourceType);
                                                        const newMappings = [...fieldMappings];
                                                        newMappings[index] = {
                                                            ...newMappings[index],
                                                            destinationField: record.sourceField,
                                                            destinationType: record.sourceType
                                                        };
                                                        setFieldMappings(newMappings);
                                                        console.log('Updated mapping:', newMappings[index]);
                                                    }}
                                                    size="small"
                                                    title="Copy source to destination"
                                                    disabled={!isEditing}
                                                />
                                                <Button
                                                    type="text"
                                                    icon={<FunctionOutlined />}
                                                    onClick={() => console.log('Functions clicked for row:', index)}
                                                    size="small"
                                                    title="Functions"
                                                    className="function-btn"
                                                    disabled={!isEditing}
                                                />
                                                <Button
                                                    type="text"
                                                    danger
                                                    icon={<DeleteOutlined />}
                                                    onClick={() => handleRemoveMapping(index)}
                                                    size="small"
                                                    title="Delete"
                                                    disabled={!isEditing}
                                                />
                                            </Space>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </Content>
                </Layout >
            </Spin>
        </div >
    );
}