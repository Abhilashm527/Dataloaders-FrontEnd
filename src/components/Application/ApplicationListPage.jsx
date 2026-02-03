import React, { useState, useEffect } from 'react';
import { Layout, Card, Button, Empty, Spin, message, Modal, Input, Form, Typography, Tag, Dropdown, Table, Space, Segmented } from 'antd';
import {
    PlusOutlined,
    AppstoreOutlined,
    HomeOutlined,
    EditOutlined,
    DeleteOutlined,
    MoreOutlined,
    ClockCircleOutlined,
    DatabaseOutlined,
    NodeIndexOutlined,
    BranchesOutlined,
    UnorderedListOutlined,
    AppstoreAddOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../Sidebar';
import AppHeader from '../AppHeader';
import { useSpace } from '../context/SpaceContext';
import PipelineService from '../../services/PipelineService';

const { Content } = Layout;
const { Text, Title } = Typography;

export default function ApplicationListPage() {
    const navigate = useNavigate();
    const { currentSpace, hasPermission, loading: spaceLoading } = useSpace();

    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingApp, setEditingApp] = useState(null);
    const [appName, setAppName] = useState('');
    const [appDescription, setAppDescription] = useState('');
    const [viewMode, setViewMode] = useState('card'); // 'card' or 'table'

    useEffect(() => {
        if (currentSpace?.id) {
            loadApplications();
        } else {
            setApplications([]);
        }
    }, [currentSpace?.id]);

    const loadApplications = async () => {
        if (!currentSpace?.id) return;

        try {
            setLoading(true);
            const data = await PipelineService.getAllApplications();

            const applicationsWithDefaults = data.map((app) => ({
                ...app,
                status: app.active ? 'active' : 'inactive',
                description: app.description || '',
                updatedAt: new Date(app.createdAt * 1000).toISOString(),
            }));

            setApplications(applicationsWithDefaults);
        } catch (error) {
            console.log('No applications found or error loading:', error.message);
            setApplications([]);
        } finally {
            setLoading(false);
        }
    };

    const handleAddApplication = () => {
        if (!hasPermission('CREATE')) {
            message.error('You do not have permission to create applications in this space');
            return;
        }

        setEditingApp(null);
        setAppName('');
        setAppDescription('');
        setIsModalOpen(true);
    };

    const handleEditApplication = (app) => {
        if (!hasPermission('UPDATE')) {
            message.error('You do not have permission to edit applications in this space');
            return;
        }

        setEditingApp(app);
        setAppName(app.name);
        setAppDescription(app.description || '');
        setIsModalOpen(true);
    };

    const handleDeleteApplication = (app) => {
        if (!hasPermission('DELETE')) {
            message.error('You do not have permission to delete applications in this space');
            return;
        }

        Modal.confirm({
            title: 'Delete Application',
            content: `Are you sure you want to delete "${app.name}"? This will delete all associated resources, dataflows, and mappings.`,
            okText: 'Delete',
            okType: 'danger',
            onOk: async () => {
                try {
                    await PipelineService.deleteApplication(app.id);
                    message.success('Application deleted successfully');
                    await loadApplications();
                } catch (error) {
                    message.error('Failed to delete application');
                    console.error('Error deleting application:', error);
                }
            }
        });
    };

    const handleSaveApplication = async () => {
        if (!appName) {
            message.error('Please fill in application name');
            return;
        }

        try {
            if (editingApp) {
                await PipelineService.updateApplication(editingApp.id, {
                    name: appName,
                    description: appDescription
                });
                message.success('Application updated successfully');
            } else {
                await PipelineService.createApplication({
                    name: appName,
                    description: appDescription
                });
                message.success('Application created successfully');
            }
            setIsModalOpen(false);
            setEditingApp(null);
            await loadApplications();
        } catch (error) {
            message.error(editingApp ? 'Failed to update application' : 'Failed to create application');
            console.error('Error saving application:', error);
        }
    };

    const handleCardClick = (app) => {
        navigate(`/applications/${app.id}`);
    };

    const getMenuItems = (app) => [
        {
            key: 'edit',
            label: 'Edit',
            icon: <EditOutlined />,
            onClick: () => handleEditApplication(app),
            disabled: !hasPermission('UPDATE')
        },
        {
            type: 'divider'
        },
        {
            key: 'delete',
            label: 'Delete',
            icon: <DeleteOutlined />,
            danger: true,
            onClick: () => handleDeleteApplication(app),
            disabled: !hasPermission('DELETE')
        }
    ];

    // Table columns
    const columns = [
        {
            title: 'Application',
            dataIndex: 'name',
            key: 'name',
            onHeaderCell: () => ({
                style: { paddingLeft: '24px' }
            }),
            onCell: () => ({
                style: { paddingLeft: '24px' }
            }),
            render: (text, record) => (
                <Text
                    strong
                    style={{
                        cursor: 'pointer',
                        color: '#262626',
                        transition: 'all 0.3s'
                    }}
                    onClick={() => handleCardClick(record)}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.color = '#1677ff';
                        e.currentTarget.style.textDecoration = 'underline';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.color = '#262626';
                        e.currentTarget.style.textDecoration = 'none';
                    }}
                >
                    {text}
                </Text>
            ),
        },
        {
            title: 'Description',
            dataIndex: 'description',
            key: 'description',
            render: (text) => <Text type="secondary" style={{ fontSize: 12 }}>{text || 'No description'}</Text>,
        },
        {
            title: 'Resources',
            dataIndex: 'resourceCount',
            key: 'resourceCount',
            width: 100,
            render: (count) => (
                <Space size={4}>
                    <DatabaseOutlined style={{ fontSize: 12, color: '#722ed1' }} />
                    <Text style={{ fontSize: 12 }}>{count || 0}</Text>
                </Space>
            ),
        },
        {
            title: 'Dataflows',
            dataIndex: 'dataflowCount',
            key: 'dataflowCount',
            width: 100,
            render: (count) => (
                <Space size={4}>
                    <NodeIndexOutlined style={{ fontSize: 12, color: '#13c2c2' }} />
                    <Text style={{ fontSize: 12 }}>{count || 0}</Text>
                </Space>
            ),
        },
        {
            title: 'Mappings',
            dataIndex: 'mappingCount',
            key: 'mappingCount',
            width: 100,
            render: (count) => (
                <Space size={4}>
                    <BranchesOutlined style={{ fontSize: 12, color: '#722ed1' }} />
                    <Text style={{ fontSize: 12 }}>{count || 0}</Text>
                </Space>
            ),
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            width: 80,
            render: (status) => (
                <Tag color={status === 'active' ? 'green' : 'default'} style={{ fontSize: 11, margin: 0 }}>
                    {status?.toUpperCase() || 'DRAFT'}
                </Tag>
            ),
        },
        {
            title: 'Updated',
            dataIndex: 'updatedAt',
            key: 'updatedAt',
            width: 140,
            render: (date) => (
                <Text type="secondary" style={{ fontSize: 11 }}>
                    {new Date(date).toLocaleString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit',
                        hour12: true
                    }).replace('am', 'AM').replace('pm', 'PM')}
                </Text>
            ),
        },
        {
            title: '',
            key: 'actions',
            width: 50,
            render: (_, record) => (
                <Dropdown menu={{ items: getMenuItems(record) }} trigger={['click']} placement="bottomRight">
                    <Button type="text" size="small" icon={<MoreOutlined />} />
                </Dropdown>
            ),
        },
    ];

    // Loading state
    if (spaceLoading) {
        return (
            <Layout style={{ minHeight: '100vh' }}>
                <Sidebar />
                <Layout>
                    <AppHeader />
                    <Content style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 'calc(100vh - 50px)', background: '#fafafa' }}>
                        <Spin size="large" tip="Loading space..." />
                    </Content>
                </Layout>
            </Layout>
        );
    }

    // No space selected
    if (!currentSpace) {
        return (
            <Layout style={{ minHeight: '100vh' }}>
                <Sidebar />
                <Layout>
                    <AppHeader />
                    <Content style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 'calc(100vh - 50px)', background: '#fafafa' }}>
                        <div style={{ textAlign: 'center', maxWidth: 500 }}>
                            <AppstoreOutlined style={{ fontSize: 80, color: '#d9d9d9', marginBottom: 24 }} />
                            <h2 style={{ fontSize: 24, color: '#262626', marginBottom: 12, fontWeight: 600 }}>
                                No Space Selected
                            </h2>
                            <p style={{ fontSize: 15, color: '#8c8c8c', marginBottom: 32, lineHeight: 1.6 }}>
                                Select a space from the header dropdown to manage applications.
                            </p>
                        </div>
                    </Content>
                </Layout>
            </Layout>
        );
    }

    const breadcrumbs = [
        {
            icon: <HomeOutlined />,
            label: 'Home',
            onClick: () => navigate('/')
        },
        {
            label: 'Applications',
        }
    ];

    return (
        <Layout style={{ minHeight: '100vh' }}>
            <Sidebar />
            <Layout>
                <AppHeader breadcrumbs={breadcrumbs} />
                <Content style={{ padding: '16px 20px', background: '#fafafa', minHeight: 'calc(100vh - 50px)' }}>
                    {/* Header */}
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 16
                    }}>
                        <div>
                            <Title level={4} style={{ margin: 0, marginBottom: 4 }}>Applications</Title>
                            <Text type="secondary" style={{ fontSize: 13 }}>
                                {currentSpace.name}
                            </Text>
                        </div>
                        <Space size={12}>
                            <Segmented
                                value={viewMode}
                                onChange={setViewMode}
                                options={[
                                    { value: 'card', icon: <AppstoreAddOutlined /> },
                                    { value: 'table', icon: <UnorderedListOutlined /> },
                                ]}
                                size="small"
                            />
                            {hasPermission('CREATE') && (
                                <Button
                                    type="primary"
                                    icon={<PlusOutlined />}
                                    onClick={handleAddApplication}
                                    size="middle"
                                >
                                    Create Application
                                </Button>
                            )}
                        </Space>
                    </div>

                    {/* Content */}
                    {loading ? (
                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
                            <Spin size="large" tip="Loading applications..." />
                        </div>
                    ) : applications.length === 0 ? (
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            minHeight: 400,
                            background: '#fff',
                            borderRadius: 2,
                            border: '1px solid #f0f0f0'
                        }}>
                            <Empty
                                image={Empty.PRESENTED_IMAGE_SIMPLE}
                                description={
                                    <div>
                                        <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                                            No Applications Yet
                                        </Text>
                                        <Text type="secondary" style={{ fontSize: 13 }}>
                                            Create your first application to get started
                                        </Text>
                                    </div>
                                }
                            >
                                {hasPermission('CREATE') && (
                                    <Button
                                        type="primary"
                                        icon={<PlusOutlined />}
                                        onClick={handleAddApplication}
                                    >
                                        Create First Application
                                    </Button>
                                )}
                            </Empty>
                        </div>
                    ) : viewMode === 'card' ? (
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                            gap: 12
                        }}>
                            {applications.map((app) => (
                                <Card
                                    key={app.id}
                                    size="small"
                                    hoverable
                                    style={{
                                        borderRadius: 2,
                                        border: '1px solid #f0f0f0',
                                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                        cursor: 'pointer'
                                    }}
                                    bodyStyle={{ padding: 12 }}
                                    onClick={() => handleCardClick(app)}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.08)';
                                        e.currentTarget.style.transform = 'translateY(-1px)';
                                        e.currentTarget.style.borderColor = '#d9d9d9';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.boxShadow = 'none';
                                        e.currentTarget.style.transform = 'translateY(0)';
                                        e.currentTarget.style.borderColor = '#f0f0f0';
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                                        <Space size={8} style={{ flex: 1, minWidth: 0 }}>
                                            <AppstoreOutlined style={{ fontSize: 18, color: '#1677ff' }} />
                                            <Text strong style={{ fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                {app.name}
                                            </Text>
                                        </Space>
                                        <Dropdown
                                            menu={{ items: getMenuItems(app) }}
                                            trigger={['click']}
                                            placement="bottomRight"
                                        >
                                            <Button
                                                type="text"
                                                size="small"
                                                icon={<MoreOutlined />}
                                                onClick={(e) => e.stopPropagation()}
                                            />
                                        </Dropdown>
                                    </div>

                                    <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 10, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {app.description || 'No description'}
                                    </Text>

                                    <div style={{
                                        display: 'flex',
                                        gap: 12,
                                        marginBottom: 8,
                                        paddingTop: 8,
                                        borderTop: '1px solid #f0f0f0'
                                    }}>
                                        <Space size={4}>
                                            <DatabaseOutlined style={{ fontSize: 12, color: '#722ed1' }} />
                                            <Text type="secondary" style={{ fontSize: 11 }}>{app.resourceCount || 0}</Text>
                                        </Space>
                                        <Space size={4}>
                                            <NodeIndexOutlined style={{ fontSize: 12, color: '#13c2c2' }} />
                                            <Text type="secondary" style={{ fontSize: 11 }}>{app.dataflowCount || 0}</Text>
                                        </Space>
                                        <Space size={4}>
                                            <BranchesOutlined style={{ fontSize: 12, color: '#722ed1' }} />
                                            <Text type="secondary" style={{ fontSize: 11 }}>{app.mappingCount || 0}</Text>
                                        </Space>
                                    </div>

                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <Tag color={app.status === 'active' ? 'green' : 'default'} style={{ fontSize: 10, margin: 0, padding: '0 6px', lineHeight: '18px' }}>
                                            {app.status?.toUpperCase() || 'DRAFT'}
                                        </Tag>
                                        <Space size={4}>
                                            <ClockCircleOutlined style={{ fontSize: 10, color: '#bfbfbf' }} />
                                            <Text type="secondary" style={{ fontSize: 10 }}>
                                                {new Date(app.updatedAt).toLocaleDateString()}
                                            </Text>
                                        </Space>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    ) : (
                        <Table
                            columns={columns}
                            dataSource={applications}
                            rowKey="id"
                            size="small"
                            bordered
                            pagination={{
                                pageSize: 20,
                                showSizeChanger: true,
                                showTotal: (total) => `Total ${total} applications`,
                            }}
                            style={{
                                background: '#fff',
                                borderRadius: 2
                            }}
                        />
                    )}
                </Content>
            </Layout>

            {/* Create/Edit Modal */}
            <Modal
                title={editingApp ? "Edit Application" : "Create Application"}
                open={isModalOpen}
                onOk={handleSaveApplication}
                onCancel={() => {
                    setIsModalOpen(false);
                    setEditingApp(null);
                }}
                okText={editingApp ? "Save Changes" : "Create Application"}
            >
                <div style={{ marginTop: 16 }}>
                    <Form layout="vertical">
                        <Form.Item label="Application Name" required>
                            <Input
                                placeholder="e.g., Retail Data Pipeline, Sales Analytics"
                                value={appName}
                                onChange={(e) => setAppName(e.target.value)}
                            />
                        </Form.Item>
                        <Form.Item label="Description">
                            <Input.TextArea
                                placeholder="Optional description"
                                value={appDescription}
                                onChange={(e) => setAppDescription(e.target.value)}
                                rows={3}
                            />
                        </Form.Item>
                    </Form>
                </div>
            </Modal>
        </Layout>
    );
}
