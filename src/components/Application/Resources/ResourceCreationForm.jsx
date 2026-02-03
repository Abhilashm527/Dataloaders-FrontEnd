import React, { useState, useEffect } from 'react';
import {
    Form,
    Input,
    Select,
    Button,
    Typography,
    Row,
    Col,
    Space,
    Tag,
    Divider,
    Spin
} from 'antd';
import {
    EditOutlined,
    SaveOutlined,
    CloseOutlined,
    DatabaseOutlined,
    LockOutlined,
    CloudServerOutlined,
    ApiOutlined,
    FileTextOutlined,
    SafetyCertificateOutlined,
    InfoCircleOutlined
} from '@ant-design/icons';

const { Text } = Typography;
const { Option } = Select;

// Resource type icons mapping
const resourceTypeIcons = {
    MySQL: <DatabaseOutlined style={{ color: '#00758f' }} />,
    PostgreSQL: <DatabaseOutlined style={{ color: '#336791' }} />,
    MongoDB: <DatabaseOutlined style={{ color: '#4DB33D' }} />,
    'SQL Server': <DatabaseOutlined style={{ color: '#CC2927' }} />,
    Oracle: <DatabaseOutlined style={{ color: '#F80000' }} />,
    Redis: <DatabaseOutlined style={{ color: '#DC382D' }} />,
    Elasticsearch: <CloudServerOutlined style={{ color: '#FEC514' }} />,
    'REST API': <ApiOutlined style={{ color: '#1890ff' }} />,
    GraphQL: <ApiOutlined style={{ color: '#E535AB' }} />,
    S3: <CloudServerOutlined style={{ color: '#FF9900' }} />,
    'Azure Blob': <CloudServerOutlined style={{ color: '#0089D6' }} />,
    GCS: <CloudServerOutlined style={{ color: '#4285F4' }} />,
    File: <FileTextOutlined style={{ color: '#52c41a' }} />,
    default: <DatabaseOutlined style={{ color: '#1890ff' }} />
};

const ResourceCreationForm = ({
    applicationId,
    resourceConfigs = {},
    onSuccess,
    onCancel,
    onTypeChange,
    mode = 'create',
    initialValues = null
}) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [selectedType, setSelectedType] = useState(mode === 'edit' ? initialValues?.type : null);
    const [loadingConfig, setLoadingConfig] = useState(false);

    const isEdit = mode === 'edit';

    console.log('ResourceCreationForm render:', { mode, isEdit, initialValues, selectedType, resourceConfigs });

    useEffect(() => {
        console.log('ResourceCreationForm useEffect:', { isEdit, initialValues, resourceConfigs });
        if (isEdit && initialValues) {
            form.setFieldsValue({
                name: initialValues.name,
                type: initialValues.type,
                description: initialValues.description,
                ...initialValues.configuration
            });
            setSelectedType(initialValues.type);

            // Fetch configuration fields for the resource type in edit mode
            if (onTypeChange && initialValues.type) {
                console.log('Fetching config fields for type:', initialValues.type);
                setLoadingConfig(true);
                onTypeChange(initialValues.type).finally(() => {
                    console.log('Config fields fetched, resourceConfigs should be updated');
                    setLoadingConfig(false);
                });
            }
        } else if (!isEdit) {
            form.resetFields();
            setSelectedType(null);
        }
    }, [isEdit, initialValues, form]);

    const handleTypeChange = async (value) => {
        setSelectedType(value);

        // Only set the type and defaults, preserve name/description
        // We don't resetFields() here to avoid clearing the type we just selected
        const updates = { type: value };

        if (onTypeChange) {
            setLoadingConfig(true);
            try {
                await onTypeChange(value);
            } finally {
                setLoadingConfig(false);
            }
        }

        const config = resourceConfigs[value];
        if (config) {
            const fields = Array.isArray(config) ? config : config.fields;
            if (fields) {
                fields.forEach(field => {
                    if (field.defaultValue) {
                        updates[field.name] = field.defaultValue;
                    }
                });
            }
        }
        form.setFieldsValue(updates);
    };

    const handleSubmit = async (values) => {
        try {
            setLoading(true);
            const { name, type, description, ...allOtherFields } = values;

            // Filter configuration fields to only include those relevant to the selected type
            const config = resourceConfigs[type];
            const validFields = config ? (Array.isArray(config) ? config : config.fields || []) : [];
            const validFieldNames = new Set(validFields.map(f => f.name));

            const configuration = {};
            Object.keys(allOtherFields).forEach(key => {
                if (validFieldNames.has(key)) {
                    configuration[key] = allOtherFields[key];
                }
            });

            const resourceData = {
                name,
                type,
                description,
                configuration,
                applicationId
            };

            await onSuccess(resourceData);
        } catch (error) {
            console.error('Submit failed:', error);
        } finally {
            setLoading(false);
        }
    };

    const getConfigFields = () => {
        if (!selectedType || !resourceConfigs[selectedType]) {
            console.log('No config fields:', { selectedType, hasConfig: !!resourceConfigs[selectedType], resourceConfigs });
            return [];
        }
        const config = resourceConfigs[selectedType];
        const fields = Array.isArray(config) ? config : config.fields || [];
        console.log('Config fields for', selectedType, ':', fields);
        return fields;
    };

    const configFields = getConfigFields();

    const connectionFields = configFields.filter(f =>
        !/password|token|secret|key/i.test(f.name) && !f.defaultValue
    );

    const authFields = configFields.filter(f =>
        /password|token|secret|key/i.test(f.name) && !f.defaultValue
    );

    const hiddenFields = configFields.filter(f => !!f.defaultValue);

    return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#fff', overflow: 'hidden', height: '100%' }}>
            {/* Header */}
            <div style={{ padding: '12px 20px', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Space>
                    <DatabaseOutlined style={{ fontSize: 18, color: isEdit ? '#faad14' : '#1890ff' }} />
                    <Text strong style={{ fontSize: 15 }}>{isEdit ? 'Edit Resource' : 'Create New Resource'}</Text>
                    {selectedType && <Tag color={isEdit ? "orange" : "blue"}>{selectedType}</Tag>}
                </Space>
                <Space size={8}>
                    <Button icon={<CloseOutlined />} onClick={onCancel}>Cancel</Button>
                    <Button type="primary" icon={<SaveOutlined />} loading={loading} onClick={() => form.submit()}>
                        {isEdit ? 'Save Changes' : 'Create Resource'}
                    </Button>
                </Space>
            </div>

            {/* Form Content */}
            <div style={{ flex: 1, overflow: 'auto', padding: '16px 20px' }}>
                <Spin spinning={loadingConfig} tip="Loading configuration...">
                    <Form
                        form={form}
                        layout="vertical"
                        onFinish={handleSubmit}
                        size="middle"
                        onValuesChange={(changedValues) => {
                            if (changedValues.type) {
                                handleTypeChange(changedValues.type);
                            }
                        }}
                    >
                        <Row gutter={12}>
                            <Col span={8}>
                                <Form.Item
                                    name="name"
                                    label="Resource Name"
                                    rules={[{ required: true, message: 'Required' }]}
                                >
                                    <Input placeholder="e.g., Production DB" />
                                </Form.Item>
                            </Col>
                            <Col span={8}>
                                <Form.Item
                                    name="type"
                                    label="Resource Type"
                                    rules={[{ required: true, message: 'Required' }]}
                                >
                                    <Select
                                        placeholder="Select type"
                                        showSearch
                                        optionFilterProp="children"
                                        disabled={isEdit}
                                    >
                                        {Object.keys(resourceConfigs).map(type => (
                                            <Option key={type} value={type}>{type}</Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col span={8}>
                                <Form.Item name="description" label="Description">
                                    <Input placeholder="Optional" />
                                </Form.Item>
                            </Col>
                        </Row>

                        {/* Connection Settings */}
                        {connectionFields.length > 0 && (
                            <>
                                <Divider orientation="left" plain>Connection Settings</Divider>
                                <Row gutter={12}>
                                    {connectionFields.map(field => (
                                        <Col span={/url|connection|string|host/i.test(field.name) ? 24 : 8} key={field.name}>
                                            <Form.Item
                                                name={field.name}
                                                label={field.label}
                                                rules={[{ required: field.required, message: 'Required' }]}
                                                tooltip={field.helpText}
                                            >
                                                <Input placeholder={field.placeholder || field.label} />
                                            </Form.Item>
                                        </Col>
                                    ))}
                                </Row>
                            </>
                        )}

                        {/* Authentication */}
                        {authFields.length > 0 && (
                            <>
                                <Divider orientation="left" plain>Authentication</Divider>
                                <Row gutter={12}>
                                    {authFields.map(field => (
                                        <Col span={8} key={field.name}>
                                            <Form.Item
                                                name={field.name}
                                                label={field.label}
                                                rules={[{ required: field.required, message: 'Required' }]}
                                            >
                                                <Input.Password
                                                    placeholder={field.placeholder || field.label}
                                                    prefix={<LockOutlined />}
                                                />
                                            </Form.Item>
                                        </Col>
                                    ))}
                                </Row>
                            </>
                        )}

                        {/* Empty State if no fields */}
                        {selectedType && configFields.length === 0 && (
                            <div style={{ padding: '24px', textAlign: 'center', background: '#fafafa', borderRadius: 8, border: '1px dashed #d9d9d9', marginTop: 24 }}>
                                <InfoCircleOutlined style={{ fontSize: 24, color: '#bfbfbf', marginBottom: 8 }} />
                                <Text type="secondary" style={{ display: 'block' }}>
                                    No configuration fields available for this resource type.
                                </Text>
                            </div>
                        )}
                        {/* Hidden Fields for Default Values */}
                        {hiddenFields.map(field => (
                            <Form.Item key={field.name} name={field.name} hidden>
                                <Input />
                            </Form.Item>
                        ))}
                    </Form>
                </Spin>
            </div>
        </div>
    );
};

export default ResourceCreationForm;
