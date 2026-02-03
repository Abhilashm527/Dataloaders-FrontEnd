import React from 'react';
import { Input, Select, Alert, Typography } from 'antd';
import { InfoCircleOutlined } from '@ant-design/icons';

const { Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const JobInfoSection = ({
    name,
    setName,
    jobDescription,
    setJobDescription,
    jobImpacts,
    setJobImpacts,
    jobSeverity,
    setJobSeverity,
    chunkSize,
    setChunkSize,
    isEditing
}) => {
    return (
        <div style={{ padding: '0' }}>
            <Alert
                description="Provide basic details about your dataflow job including name, description, severity level, and processing parameters."
                type="info"
                banner
                showIcon
                icon={<InfoCircleOutlined style={{ fontSize: 18, verticalAlign: 'middle' }} />}
                style={{ marginBottom: 12, fontSize: 12, alignItems: 'center' }}
            />

            {/* Job Name and Description side by side */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                <div>
                    <Text style={{ display: 'block', marginBottom: 6, fontSize: 12 }}>* Job Name</Text>
                    <Input
                        placeholder="Enter Job Name"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        disabled={isEditing}
                        style={{ fontSize: 12 }}
                    />
                    {isEditing && (
                        <Text type="secondary" style={{ fontSize: 10, marginTop: 4, display: 'block' }}>
                            Name is shared across all versions. Use "Update" to change it.
                        </Text>
                    )}
                </div>
                <div>
                    <Text style={{ display: 'block', marginBottom: 6, fontSize: 12 }}>Job Description</Text>
                    <Input
                        placeholder="Add job details..."
                        rows={2}
                        value={jobDescription}
                        onChange={e => setJobDescription(e.target.value)}
                        style={{ fontSize: 12 }}
                    />
                </div>
            </div>

            {/* Three column grid for smaller fields */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                <div>
                    <Text style={{ display: 'block', marginBottom: 6, fontSize: 12 }}>Job Impacts</Text>
                    <Input
                        placeholder="Enter Job Impacts"
                        value={jobImpacts}
                        onChange={e => setJobImpacts(e.target.value)}
                        style={{ fontSize: 12 }}
                    />
                </div>
                <div>
                    <Text style={{ display: 'block', marginBottom: 6, fontSize: 12 }}>Job Severity</Text>
                    <Select
                        placeholder="Select Job Severity"
                        value={jobSeverity}
                        onChange={setJobSeverity}
                        style={{ width: '100%', height: 28, fontSize: 12 }}
                    >
                        <Option style={{ fontSize: 12 }} value="Low">Low</Option>
                        <Option style={{ fontSize: 12 }} value="Medium">Medium</Option>
                        <Option style={{ fontSize: 12 }} value="High">High</Option>
                        <Option style={{ fontSize: 12 }} value="Critical">Critical</Option>
                    </Select>
                </div>
                <div>
                    <Text style={{ display: 'block', marginBottom: 6, fontSize: 12 }}>Chunk Size</Text>
                    <Input
                        placeholder="Enter Chunk Size"
                        type="number"
                        value={chunkSize}
                        onChange={e => setChunkSize(e.target.value)}
                        style={{ fontSize: 12 }}
                    />
                </div>
            </div>
        </div>
    );
};

export default JobInfoSection;
