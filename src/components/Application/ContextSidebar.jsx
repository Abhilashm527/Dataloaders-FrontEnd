import React, { useState } from 'react';
import { Button, Typography, Space, Card, Tag, Collapse, Input, List, Tooltip } from 'antd';
import {
    FunctionOutlined,
    RobotOutlined,
    SendOutlined,
    CloseOutlined,
    BranchesOutlined,
    DeleteOutlined,
    RocketOutlined,
    PlusCircleOutlined,
    CloudUploadOutlined,
    PlayCircleOutlined
} from '@ant-design/icons';

const { Text, Title } = Typography;
const { TextArea } = Input;
const { Panel } = Collapse;

const ContextSidebar = ({ application, versions = [], onVersionSelect, onDelete, onPublish, onDeploy, onRun, isDataflowContext = false }) => {
    const [activeTab, setActiveTab] = useState(null);
    const [aiInput, setAiInput] = useState('');
    const [aiMessages, setAiMessages] = useState([
        {
            role: 'assistant',
            content: `Hi! I'm your AI assistant for ${application?.name || 'this application'}. How can I help you today?`
        }
    ]);

    // Mock variables - in real app, these would come from application context
    const variables = [
        { key: 'API_URL', value: 'https://api.example.com', type: 'string' },
        { key: 'DATABASE_NAME', value: 'production_db', type: 'string' },
        { key: 'MAX_RETRIES', value: '3', type: 'number' },
        { key: 'ENABLE_LOGGING', value: 'true', type: 'boolean' }
    ];

    const handleSendMessage = () => {
        if (!aiInput.trim()) return;

        setAiMessages([
            ...aiMessages,
            { role: 'user', content: aiInput },
            { role: 'assistant', content: 'I understand your question. Let me help you with that...' }
        ]);
        setAiInput('');
    };

    const tabs = [
        {
            key: 'variables',
            icon: <FunctionOutlined />,
            label: 'Variables',
            content: (
                <div style={{ padding: '16px', height: '100%', overflowY: 'auto' }}>
                    <Space direction="vertical" size={12} style={{ width: '100%' }}>
                        <div>
                            <Text type="secondary" style={{ fontSize: 11 }}>
                                Application
                            </Text>
                            <Text strong style={{ display: 'block', fontSize: 13 }}>{application?.name}</Text>
                        </div>

                        <Collapse
                            defaultActiveKey={['env']}
                            ghost
                            expandIconPosition="end"
                            size="small"
                        >
                            <Panel header={<Text style={{ fontSize: 12 }}>Environment Variables</Text>} key="env">
                                <List
                                    size="small"
                                    dataSource={variables}
                                    renderItem={(item) => (
                                        <List.Item style={{ padding: '6px 0', border: 'none' }}>
                                            <div style={{ width: '100%' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                                                    <Text strong style={{ fontSize: 11 }}>{item.key}</Text>
                                                    <Tag color="blue" style={{ fontSize: 9, margin: 0, padding: '0 4px' }}>{item.type}</Tag>
                                                </div>
                                                <Text type="secondary" style={{ fontSize: 10, wordBreak: 'break-all' }}>
                                                    {item.value}
                                                </Text>
                                            </div>
                                        </List.Item>
                                    )}
                                />
                            </Panel>

                            <Panel header={<Text style={{ fontSize: 12 }}>System Variables</Text>} key="system">
                                <List
                                    size="small"
                                    dataSource={[
                                        { key: 'APP_VERSION', value: '1.0.0', type: 'string' },
                                        { key: 'ENVIRONMENT', value: 'production', type: 'string' }
                                    ]}
                                    renderItem={(item) => (
                                        <List.Item style={{ padding: '6px 0', border: 'none' }}>
                                            <div style={{ width: '100%' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                                                    <Text strong style={{ fontSize: 11 }}>{item.key}</Text>
                                                    <Tag color="green" style={{ fontSize: 9, margin: 0, padding: '0 4px' }}>{item.type}</Tag>
                                                </div>
                                                <Text type="secondary" style={{ fontSize: 10 }}>
                                                    {item.value}
                                                </Text>
                                            </div>
                                        </List.Item>
                                    )}
                                />
                            </Panel>
                        </Collapse>
                    </Space>
                </div>
            )
        },
        {
            key: 'ai',
            icon: <RobotOutlined />,
            label: 'AI Assistant',
            content: (
                <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '16px' }}>
                    {/* Chat Messages */}
                    <div style={{ flex: 1, overflowY: 'auto', marginBottom: 16 }}>
                        <Space direction="vertical" size={8} style={{ width: '100%' }}>
                            {aiMessages.map((msg, index) => (
                                <div
                                    key={index}
                                    style={{
                                        display: 'flex',
                                        justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start'
                                    }}
                                >
                                    <Card
                                        size="small"
                                        style={{
                                            maxWidth: '85%',
                                            background: msg.role === 'user' ? '#1890ff' : '#f5f5f5',
                                            border: 'none'
                                        }}
                                        bodyStyle={{ padding: '6px 10px' }}
                                    >
                                        <Text style={{
                                            fontSize: 12,
                                            color: msg.role === 'user' ? '#fff' : '#262626'
                                        }}>
                                            {msg.content}
                                        </Text>
                                    </Card>
                                </div>
                            ))}
                        </Space>
                    </div>

                    {/* Input Area */}
                    <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: 12 }}>
                        <Space.Compact style={{ width: '100%' }}>
                            <TextArea
                                placeholder="Ask me anything..."
                                value={aiInput}
                                onChange={(e) => setAiInput(e.target.value)}
                                onPressEnter={(e) => {
                                    if (!e.shiftKey) {
                                        e.preventDefault();
                                        handleSendMessage();
                                    }
                                }}
                                autoSize={{ minRows: 1, maxRows: 2 }}
                                style={{ resize: 'none', fontSize: 12 }}
                            />
                            <Button
                                type="primary"
                                icon={<SendOutlined />}
                                onClick={handleSendMessage}
                                size="small"
                            />
                        </Space.Compact>
                    </div>
                </div>
            )
        },
        ...(isDataflowContext ? [{
            key: 'versions',
            icon: <CloudUploadOutlined />,
            label: 'Publish',
            content: (
                <div style={{ padding: '12px', height: '100%', overflowY: 'auto' }}>
                    {/* Publish Button */}
                    <Button
                        type="primary"
                        icon={<CloudUploadOutlined />}
                        onClick={onPublish}
                        style={{ width: '100%', marginBottom: 12 }}
                        size="small"
                    >
                        Publish New Version
                    </Button>

                    {versions.filter(v => v.status === 'PUBLISHED').length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                            <Text type="secondary" style={{ fontSize: 12 }}>No published versions available</Text>
                        </div>
                    ) : (
                        <Space direction="vertical" size={8} style={{ width: '100%' }}>
                            {versions.filter(v => v.status === 'PUBLISHED').map((version, index) => {
                                // Use publishedVersion field from backend (already formatted as "v1.1", "v2.0", etc.)
                                const versionDisplay = version.publishedVersion || `v${index + 1}.0`;

                                return (
                                    <Card
                                        key={version.id}
                                        size="small"
                                        onClick={() => onVersionSelect && onVersionSelect(version)}
                                        className="version-card"
                                        style={{
                                            cursor: 'pointer',
                                            borderRadius: 4,
                                            border: '1px solid #f0f0f0',
                                            transition: 'all 0.2s'
                                        }}
                                        bodyStyle={{ padding: '8px 12px' }}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                                            <Text strong style={{ fontSize: 12 }}>{versionDisplay}</Text>
                                            <Button
                                                danger
                                                type="text"
                                                size="small"
                                                icon={<DeleteOutlined />}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onDelete && onDelete(version);
                                                }}
                                                style={{ fontSize: 12, padding: 0, height: 'auto', color: '#ff4d4f' }}
                                            />
                                        </div>
                                        <Text type="secondary" style={{ fontSize: 10, display: 'block', marginBottom: 6 }}>
                                            {version.jobName || 'Unnamed'}
                                        </Text>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Text type="secondary" style={{ fontSize: 9 }}>
                                                {new Date(version.createdAt * 1000).toLocaleDateString('en-US', {
                                                    month: 'short',
                                                    day: 'numeric',
                                                    year: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </Text>
                                            <Button
                                                type="primary"
                                                size="small"
                                                icon={<RocketOutlined />}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onDeploy && onDeploy(version);
                                                }}
                                                style={{ fontSize: 10, height: 20, padding: '0 8px' }}
                                            >
                                                Deploy
                                            </Button>
                                        </div>
                                    </Card>
                                );
                            })}
                        </Space>
                    )}
                </div>
            )
        }, {
            key: 'deployed',
            icon: <RocketOutlined />,
            label: 'Deployed',
            content: (
                <div style={{ padding: '12px', height: '100%', overflowY: 'auto' }}>
                    {versions.filter(v => v.status === 'DEPLOYED').length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                            <Text type="secondary" style={{ fontSize: 12 }}>No deployed versions available</Text>
                        </div>
                    ) : (
                        <Space direction="vertical" size={8} style={{ width: '100%' }}>
                            {versions.filter(v => v.status === 'DEPLOYED').map((version, index) => {
                                const versionDisplay = version.publishedVersion || `v${index + 1}.0`;
                                return (
                                    <Card
                                        key={version.id}
                                        size="small"
                                        onClick={() => onVersionSelect && onVersionSelect(version)}
                                        className="version-card"
                                        style={{
                                            cursor: 'pointer',
                                            borderRadius: 4,
                                            border: '1px solid #f0f0f0',
                                            transition: 'all 0.2s'
                                        }}
                                        bodyStyle={{ padding: '8px 12px' }}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                                            <Text strong style={{ fontSize: 12 }}>{versionDisplay}</Text>
                                            <Tag color="green" style={{ fontSize: 9, margin: 0, padding: '0 4px' }}>Active</Tag>
                                        </div>
                                        <Text type="secondary" style={{ fontSize: 10, display: 'block', marginBottom: 6 }}>
                                            {version.deployName || version.jobName || 'Unnamed'}
                                        </Text>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Text type="secondary" style={{ fontSize: 9 }}>
                                                {new Date(version.createdAt * 1000).toLocaleDateString('en-US', {
                                                    month: 'short',
                                                    day: 'numeric',
                                                    year: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </Text>
                                            {/* Debug: {String(version.manualRun)} */}
                                            {(version.manualRun === true || version.manualRun === 'true' || !version.schedule) && (
                                                <Button
                                                    type="primary"
                                                    size="small"
                                                    icon={<PlayCircleOutlined />}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        onRun && onRun(version);
                                                    }}
                                                    style={{ fontSize: 10, height: 20, padding: '0 8px', background: '#52c41a', borderColor: '#52c41a' }}
                                                >
                                                    Run
                                                </Button>
                                            )}
                                        </div>
                                    </Card>
                                );
                            })}
                        </Space>
                    )}
                </div>
            )
        }] : [])
    ];

    const handleTabClick = (key) => {
        setActiveTab(activeTab === key ? null : key);
    };

    // Close dataflow-specific tabs when context is lost
    React.useEffect(() => {
        if (!isDataflowContext && (activeTab === 'versions' || activeTab === 'deployed')) {
            setActiveTab(null);
        }
    }, [isDataflowContext, activeTab]);

    return (
        <div style={{ display: 'flex', height: '100%' }}>
            {/* Sliding Panel */}
            <div style={{
                width: activeTab ? 250 : 0,
                background: '#fff',
                borderLeft: activeTab ? '1px solid #f0f0f0' : 'none',
                transition: 'width 0.3s ease',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                height: '100%'
            }}>
                {activeTab && (
                    <>
                        <div style={{
                            padding: '12px 16px',
                            borderBottom: '1px solid #f0f0f0',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}>
                            <Text strong style={{ fontSize: 13 }}>
                                {tabs.find(t => t.key === activeTab)?.label}
                            </Text>
                            <Button
                                type="text"
                                size="small"
                                icon={<CloseOutlined />}
                                onClick={() => setActiveTab(null)}
                            />
                        </div>
                        <div style={{ flex: 1, overflow: 'hidden' }}>
                            {tabs.find(t => t.key === activeTab)?.content}
                        </div>
                    </>
                )}
            </div>

            {/* Icon Tab Bar */}
            <div style={{
                width: 48,
                background: '#fafafa',
                borderLeft: '1px solid #f0f0f0',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                padding: '12px 0',
                gap: 8
            }}>
                {tabs.map(tab => (
                    <Tooltip key={tab.key} title={tab.label} placement="left">
                        <Button
                            type={activeTab === tab.key ? 'primary' : 'text'}
                            icon={tab.icon}
                            onClick={() => handleTabClick(tab.key)}
                            style={{
                                width: 36,
                                height: 36,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                        />
                    </Tooltip>
                ))}
            </div>
        </div>
    );
};

export default ContextSidebar;
