import React from 'react';
import { Typography, Select, Input, Button } from 'antd';
import { EditOutlined } from '@ant-design/icons';

const { Text } = Typography;
const { Option } = Select;

export default function MappingSelector({
    mappings = [],
    selectedMapping = null,
    loadingMappings = false,
    onMappingSelect,
    onMappingEdit
}) {
    return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, padding: '16px 0' }}>
            <div style={{ gridColumn: '1 / -1' }}>
                <Text strong style={{ display: 'block', marginBottom: 8 }}>Select Mapping *</Text>
                <Select
                    placeholder="Choose a mapping"
                    value={selectedMapping?.id}
                    onChange={(value) => onMappingSelect(value)}
                    style={{ width: '100%' }}
                    showSearch
                    filterOption={(input, option) =>
                        option.children.toLowerCase().includes(input.toLowerCase())
                    }
                    loading={loadingMappings}
                >
                    {mappings.map(mapping => (
                        <Option key={mapping.id} value={mapping.id}>
                            {mapping.name} ({mapping.mappings?.length || 0} fields)
                        </Option>
                    ))}
                </Select>
            </div>

            {selectedMapping && (
                <>
                    <div>
                        <Text strong style={{ display: 'block', marginBottom: 8 }}>Mapping Name</Text>
                        <Input value={selectedMapping.mappingName} disabled />
                    </div>
                    <div>
                        <Text strong style={{ display: 'block', marginBottom: 8 }}>Field Mappings</Text>
                        <Input value={`${selectedMapping.mappings?.length || 0} field(s)`} disabled />
                    </div>
                    <div>
                        <Text strong style={{ display: 'block', marginBottom: 8 }}>Status</Text>
                        <Input value={selectedMapping.isActive ? 'Active' : 'Inactive'} disabled />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                        <Button
                            type="primary"
                            icon={<EditOutlined />}
                            onClick={onMappingEdit}
                            block

                        >
                            Edit Mapping
                        </Button>
                    </div>
                </>
            )}

            {!selectedMapping && !loadingMappings && (
                <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '20px' }}>
                    <Text type="secondary">
                        {mappings.length === 0
                            ? 'No mappings available. Create mappings in the Mappings section first.'
                            : 'Please select a mapping to view details'}
                    </Text>
                </div>
            )}
        </div>
    );
}
