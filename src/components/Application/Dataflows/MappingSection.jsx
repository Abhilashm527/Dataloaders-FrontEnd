import React from 'react';
import { Select, Alert, Typography, Spin, Empty } from 'antd';
import { InfoCircleOutlined } from '@ant-design/icons';
import MappingEditor from '../Mappings/MappingEditor';

const { Text } = Typography;
const { Option } = Select;

const MappingSection = ({
    mappings,
    loadingMappings,
    selectedMapping,
    handleMappingSelect,
    resources,
    handleMappingSave,
    handleMappingNameChange,
    setSelectedMapping,
    setIsEditingMapping
}) => {
    return (
        <div style={{ padding: '16px 0' }}>
            <Alert
                description="Choose a mapping to define how source data fields are transformed and mapped to target fields. You can edit the selected mapping inline."
                type="info"
                banner
                showIcon
                icon={<InfoCircleOutlined style={{ fontSize: 18, verticalAlign: 'middle' }} />}
                style={{ marginBottom: 12, fontSize: 12, alignItems: 'center' }}
            />
            <div style={{ marginBottom: 16 }}>
                <Text style={{ display: 'block', marginBottom: 8, fontSize: 12 }}>Select Mapping *</Text>
                {loadingMappings ? (
                    <Spin />
                ) : (
                    <Select
                        placeholder="Choose a mapping"
                        value={selectedMapping?.id}
                        onChange={(value) => handleMappingSelect(value)}
                        style={{ width: '100%', fontSize: 12 }}
                        showSearch
                        allowClear
                        filterOption={(input, option) =>
                            option.children.toLowerCase().includes(input.toLowerCase())
                        }
                        notFoundContent={
                            <Empty
                                image={Empty.PRESENTED_IMAGE_SIMPLE}
                                description="No mappings available"
                                style={{ padding: '20px 0' }}
                            >
                                <Text type="secondary" style={{ fontSize: 12 }}>
                                    Create mappings in the Mappings section first
                                </Text>
                            </Empty>
                        }
                    >
                        {mappings.map(mapping => (
                            <Option key={mapping.id} value={mapping.id}>
                                {mapping.name}
                            </Option>
                        ))}
                    </Select>
                )}
                {selectedMapping && (
                    <Text type="secondary" style={{ fontSize: 11, display: 'block', marginTop: 8 }}>
                        Selected: <Text>{selectedMapping.name}</Text>
                    </Text>
                )}
            </div>

            {selectedMapping && (
                <div style={{ marginTop: 16 }}>
                    <MappingEditor
                        mapping={selectedMapping}
                        resources={resources}
                        mappingId={selectedMapping?.id}
                        onSave={handleMappingSave}
                        onNameChange={handleMappingNameChange}
                        isEditing={true}
                        onCancel={() => {
                            setSelectedMapping(null);
                            setIsEditingMapping(false);
                        }}
                        hideDelete={true}
                        compact={true}
                    />
                </div>
            )}
        </div>
    );
};

export default MappingSection;
