import React, { useEffect, useState } from 'react';
import {
    Typography,
    Button,
    Space,
    Tag,
    Divider,
    Row,
    Col,
    Spin
} from 'antd';
import {
    DatabaseOutlined,
    EditOutlined,
    DeleteOutlined,
    LockOutlined
} from '@ant-design/icons';

const { Text } = Typography;

export const ResourceView = ({ item, appId, onEdit, onDelete, resourceConfigs = {} }) => {
    const [configFields, setConfigFields] = useState([]);

    useEffect(() => {
        if (item?.type && resourceConfigs[item.type]) {
            const config = resourceConfigs[item.type];
            const fields = Array.isArray(config) ? config : config.fields || [];
            setConfigFields(fields);
        }
    }, [item, resourceConfigs]);

    const formatLabel = (key) => {
        // Find the field definition to get the proper label
        const field = configFields.find(f => f.name === key);
        if (field?.label) return field.label;

        // Fallback to formatting the key
        return key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
    };

    const configEntries = item.configuration ? Object.entries(item.configuration) : [];

    const connectionFields = configEntries.filter(([key]) =>
        !/password|token|secret|key/i.test(key)
    );

    const authFields = configEntries.filter(([key]) =>
        /password|token|secret|key/i.test(key)
    );

    return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#fff', overflow: 'hidden', height: '100%' }}>
            {/* Header */}
            <div style={{ padding: '12px 20px', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Space>
                    <DatabaseOutlined style={{ fontSize: 18, color: '#52c41a' }} />
                    <Text strong style={{ fontSize: 15 }}>{item.name}</Text>
                    <Tag color="green">{item.type}</Tag>
                </Space>
                <Space size={8}>
                    <Button danger icon={<DeleteOutlined />} onClick={() => onDelete(appId, item.id)}>Delete</Button>
                    <Button type="primary" icon={<EditOutlined />} onClick={() => onEdit(appId, item)}>Edit</Button>
                </Space>
            </div>

            {/* Content */}
            <div style={{ flex: 1, overflow: 'auto', padding: '16px 20px' }}>
                {/* Basic Information */}
                <Row gutter={12} style={{ marginBottom: 24 }}>
                    <Col span={8}>
                        <div style={{ marginBottom: 8 }}>
                            <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Resource Name</Text>
                            <Text strong>{item.name}</Text>
                        </div>
                    </Col>
                    <Col span={8}>
                        <div style={{ marginBottom: 8 }}>
                            <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Resource Type</Text>
                            <Text strong>{item.type}</Text>
                        </div>
                    </Col>
                    <Col span={8}>
                        <div style={{ marginBottom: 8 }}>
                            <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Description</Text>
                            <Text strong>{item.description || '-'}</Text>
                        </div>
                    </Col>
                </Row>

                {/* Connection Settings */}
                {connectionFields.length > 0 && (
                    <>
                        <Divider orientation="left" plain>Connection Settings</Divider>
                        <Row gutter={12}>
                            {connectionFields.map(([key, value]) => {
                                const isWide = /url|connection|string|host/i.test(key);
                                return (
                                    <Col span={isWide ? 24 : 8} key={key}>
                                        <div style={{ padding: '8px 12px', background: '#fafafa', borderRadius: 4, border: '1px solid #f0f0f0', marginBottom: 12 }}>
                                            <Text type="secondary" style={{ fontSize: 11, display: 'block' }}>{formatLabel(key)}</Text>
                                            <Text strong>{value || '-'}</Text>
                                        </div>
                                    </Col>
                                );
                            })}
                        </Row>
                    </>
                )}

                {/* Authentication */}
                {authFields.length > 0 && (
                    <>
                        <Divider orientation="left" plain>Authentication</Divider>
                        <Row gutter={12}>
                            {authFields.map(([key, value]) => (
                                <Col span={8} key={key}>
                                    <div style={{ padding: '8px 12px', background: '#fafafa', borderRadius: 4, border: '1px solid #f0f0f0', marginBottom: 12 }}>
                                        <Text type="secondary" style={{ fontSize: 11, display: 'block' }}>{formatLabel(key)}</Text>
                                        <Space>
                                            <LockOutlined style={{ fontSize: 12, color: '#8c8c8c' }} />
                                            <Text strong>••••••••</Text>
                                        </Space>
                                    </div>
                                </Col>
                            ))}
                        </Row>
                    </>
                )}

                {configEntries.length === 0 && (
                    <Text type="secondary">No configuration</Text>
                )}
            </div>
        </div>
    );
};

export default ResourceView;
