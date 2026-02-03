import React from 'react';
import { Select, Typography, Space, Divider } from 'antd';
import {
    TableOutlined,
    GlobalOutlined,
    SettingOutlined
} from '@ant-design/icons';

const { Text } = Typography;
const { Option, OptGroup } = Select;

const SourceConfigSection = ({
    resources = [],
    dataTables = [],
    selectedResource,
    setSelectedResource,
    setSourceIsDataTable,
    resourceTypeConfig,
    loadingResourceType,
    sourceConfigValues,
    setSourceConfigValues,
    renderDynamicField
}) => {
    const handleSelectChange = (value) => {
        const isDT = value?.toString?.().startsWith('dt-');
        setSourceIsDataTable(isDT);
        setSelectedResource(value);
    };

    return (
        <div style={{ padding: '8px 0' }}>
            <div style={{ marginBottom: 16 }}>
                <Text style={{ fontSize: '12px', fontWeight: 500, display: 'block', marginBottom: 6 }}>
                    Source Selection
                </Text>
                <Select
                    placeholder="Select resource or internal table"
                    value={selectedResource}
                    onChange={handleSelectChange}
                    style={{ width: '100%' }}
                    showSearch
                    allowClear
                    size="middle"
                    optionLabelProp="label"
                >
                    <OptGroup label="External infrastructure">
                        {resources.map(r => (
                            <Option key={r.id} value={r.id} label={`${r.name} (${r.type})`}>
                                <Space>
                                    <GlobalOutlined style={{ color: '#1890ff', fontSize: 12 }} />
                                    <span>{r.name}</span>
                                    <Text type="secondary" style={{ fontSize: 11 }}>[{r.type}]</Text>
                                </Space>
                            </Option>
                        ))}
                    </OptGroup>
                    <OptGroup label="Internal data tables">
                        {dataTables.map(t => (
                            <Option key={t.id} value={t.id.startsWith('dt-') ? t.id : `dt-${t.id}`} label={t.name}>
                                <Space>
                                    <TableOutlined style={{ color: '#722ed1', fontSize: 12 }} />
                                    <span>{t.name}</span>
                                </Space>
                            </Option>
                        ))}
                    </OptGroup>
                </Select>
            </div>

            {loadingResourceType && (
                <div style={{ textAlign: 'center', padding: '10px' }}>
                    <Text type="secondary" style={{ fontSize: 12 }}>Loading configuration...</Text>
                </div>
            )}

            {selectedResource && !selectedResource.toString().startsWith('dt-') && resourceTypeConfig && resourceTypeConfig.configFields && (
                <>
                    <Divider orientation="left" plain style={{ margin: '16px 0', fontSize: '12px', color: '#8c8c8c' }}>
                        <Space><SettingOutlined /> Resource Configuration</Space>
                    </Divider>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                        {resourceTypeConfig.configFields
                            .sort((a, b) => (a.order || 0) - (b.order || 0))
                            .map(field => renderDynamicField(field, sourceConfigValues, setSourceConfigValues, loadingResourceType))
                        }
                    </div>
                </>
            )}

            {selectedResource && selectedResource.toString().startsWith('dt-') && (
                <div style={{
                    padding: '12px 16px',
                    background: '#f0fdf4',
                    borderRadius: '8px',
                    border: '1px solid #bbf7d0',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    marginTop: 16
                }}>
                    <TableOutlined style={{ color: '#16a34a', fontSize: '16px' }} />
                    <Text style={{ fontSize: '12px', color: '#166534' }}>
                        Connected to internal storage. No additional configuration required.
                    </Text>
                </div>
            )}

            {!selectedResource && !loadingResourceType && (
                <div style={{
                    padding: '30px 0',
                    textAlign: 'center',
                    background: '#f8fafc',
                    borderRadius: '8px',
                    border: '1px dashed #e2e8f0',
                    marginTop: 16
                }}>
                    <Text type="secondary" style={{ fontSize: '12px' }}>
                        Please select a source to continue
                    </Text>
                </div>
            )}
        </div>
    );
};

export default SourceConfigSection;
