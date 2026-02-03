import React, { useState, useEffect } from 'react';
import { Layout, Typography, Card, Row, Col, Statistic, Space, Button, List, Avatar, Spin, message } from 'antd';
import {
    AppstoreOutlined,
    NodeIndexOutlined,
    SettingOutlined,
    ArrowRightOutlined,
    RocketOutlined,
    ThunderboltOutlined,
    ClockCircleOutlined,
    FileAddOutlined,
    CheckCircleOutlined,
    EditOutlined,
    DeleteOutlined,
    PlusCircleOutlined,
    InfoCircleOutlined,
    DatabaseOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import AppHeader from './AppHeader';
import { useAuth } from './context/AuthContext';
import { useSpace } from './context/SpaceContext';
import ActivityService from '../services/ActivityService';

const { Content } = Layout;
const { Title, Text, Paragraph } = Typography;

export default function HomePage() {
    const navigate = useNavigate();
    const { user, fetchUserInfo } = useAuth();
    const { currentSpace } = useSpace();
    const [recentActivities, setRecentActivities] = useState([]);
    const [loadingActivities, setLoadingActivities] = useState(true);
    const [showAllActivities, setShowAllActivities] = useState(false);

    useEffect(() => {
        fetchUserInfo();
        loadRecentActivities();
    }, []);

    const loadRecentActivities = async () => {
        try {
            setLoadingActivities(true);
            const activities = await ActivityService.getRecentActivities();
            setRecentActivities(activities);
        } catch (error) {
            console.error('Failed to load recent activities:', error);
            message.error('Failed to load recent activities');
        } finally {
            setLoadingActivities(false);
        }
    };

    const getActivityIcon = (activityType, action) => {
        const iconMap = {
            DATAFLOW: {
                DRAFT_CREATED: { icon: FileAddOutlined, color: '#1890ff' },
                PUBLISHED: { icon: CheckCircleOutlined, color: '#52c41a' },
                UPDATED: { icon: EditOutlined, color: '#faad14' },
                DELETED: { icon: DeleteOutlined, color: '#ff4d4f' }
            },
            RESOURCE: {
                CREATED: { icon: DatabaseOutlined, color: '#1890ff' },
                UPDATED: { icon: DatabaseOutlined, color: '#faad14' },
                DELETED: { icon: DatabaseOutlined, color: '#ff4d4f' }
            },
            MAPPING: {
                CREATED: { icon: PlusCircleOutlined, color: '#1890ff' },
                UPDATED: { icon: EditOutlined, color: '#faad14' },
                DELETED: { icon: DeleteOutlined, color: '#ff4d4f' }
            }
        };

        // Try to get icon from the map
        let config = iconMap[activityType]?.[action];

        // If not found, provide fallback based on activityType
        if (!config) {
            if (activityType === 'RESOURCE') {
                config = { icon: DatabaseOutlined, color: '#1890ff' };
            } else if (activityType === 'DATAFLOW') {
                config = { icon: FileAddOutlined, color: '#1890ff' };
            } else if (activityType === 'MAPPING') {
                config = { icon: PlusCircleOutlined, color: '#1890ff' };
            } else {
                config = { icon: InfoCircleOutlined, color: '#8c8c8c' };
            }
        }

        return config;
    };

    const QuickActionCard = ({ title, description, icon, onClick, color }) => (
        <Card
            hoverable
            style={{ height: '100%', borderRadius: 8, border: '1px solid #f0f0f0' }}
            bodyStyle={{ padding: 24, display: 'flex', flexDirection: 'column', height: '100%' }}
            onClick={onClick}
        >
            <div style={{ display: 'flex', alignItems: 'flex-start', marginBottom: 16 }}>
                <div style={{
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    background: color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 16
                }}>
                    {React.cloneElement(icon, { style: { fontSize: 24 } })}
                </div>
                <div>
                    <Title level={4} style={{ margin: '0 0 4px 0', fontSize: 18 }}>{title}</Title>
                    <Text type="secondary" style={{ fontSize: 13 }}>{description}</Text>
                </div>
            </div>
            <div style={{ marginTop: 'auto', textAlign: 'right' }}>
                <Button type="link" style={{ padding: 0 }} onClick={(e) => { e.stopPropagation(); onClick(); }}>
                    Go to {title} <ArrowRightOutlined />
                </Button>
            </div>
        </Card>
    );

    return (
        <Layout style={{ minHeight: '100vh' }}>
            <Sidebar />
            <Layout>
                <AppHeader />
                <Content style={{ padding: '32px', background: '#fafafa', minHeight: 'calc(100vh - 50px)' }}>
                    <div style={{ maxWidth: 1200, margin: '0 auto' }}>

                        {/* Welcome Section */}
                        <div style={{ marginBottom: 40 }}>
                            <Title level={2} style={{ marginBottom: 8 }}>
                                Welcome back, {user?.firstName || 'User'}!
                            </Title>
                            <Text type="secondary" style={{ fontSize: 16 }}>
                                Here's what's happening in your workspace <Text strong>{currentSpace?.name || 'Default Space'}</Text> today.
                            </Text>
                        </div>

                        {/* Quick Actions Grid */}
                        <Row gutter={[24, 24]} style={{ marginBottom: 40 }}>
                            <Col xs={24} sm={12} lg={8}>
                                <QuickActionCard
                                    title="Applications"
                                    description="Manage your data applications and workflows."
                                    icon={<AppstoreOutlined style={{ color: '#1677ff' }} />}
                                    color="#e6f7ff"
                                    onClick={() => navigate('/applications')}
                                />
                            </Col>
                            <Col xs={24} sm={12} lg={8}>
                                <QuickActionCard
                                    title="Pipelines"
                                    description="Monitor and configure your data pipelines."
                                    icon={<NodeIndexOutlined style={{ color: '#722ed1' }} />}
                                    color="#f9f0ff"
                                    onClick={() => navigate('/pipelines')}
                                />
                            </Col>
                            <Col xs={24} sm={12} lg={8}>
                                <QuickActionCard
                                    title="Settings"
                                    description="Configure environment and workspace settings."
                                    icon={<SettingOutlined style={{ color: '#faad14' }} />}
                                    color="#fffbe6"
                                    onClick={() => navigate('/environment')}
                                />
                            </Col>
                        </Row>

                        <Row gutter={[24, 24]}>
                            {/* Stats Section */}
                            <Col xs={24} lg={16}>
                                <Card title="Overview" bordered={false} style={{ borderRadius: 8, height: '100%' }}>
                                    <Row gutter={24}>
                                        <Col span={8}>
                                            <Statistic
                                                title="Active Applications"
                                                value={12}
                                                prefix={<AppstoreOutlined />}
                                                valueStyle={{ color: '#3f8600' }}
                                            />
                                        </Col>
                                        <Col span={8}>
                                            <Statistic
                                                title="Running Pipelines"
                                                value={5}
                                                prefix={<ThunderboltOutlined />}
                                                valueStyle={{ color: '#1677ff' }}
                                            />
                                        </Col>
                                        <Col span={8}>
                                            <Statistic
                                                title="Total Resources"
                                                value={28}
                                                prefix={<NodeIndexOutlined />}
                                            />
                                        </Col>
                                    </Row>
                                    <div style={{ marginTop: 24, height: 200, background: '#f5f5f5', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <Text type="secondary">Activity Chart Placeholder</Text>
                                    </div>
                                </Card>
                            </Col>

                            {/* Recent Activity Section */}
                            <Col xs={24} lg={8}>
                                <Card
                                    title="Recent Activity"
                                    bordered={false}
                                    style={{ borderRadius: 8, height: '100%' }}
                                    extra={
                                        <Button
                                            type="text"
                                            size="small"
                                            onClick={loadRecentActivities}
                                            loading={loadingActivities}
                                        >
                                            Refresh
                                        </Button>
                                    }
                                >
                                    {loadingActivities ? (
                                        <div style={{ textAlign: 'center', padding: '40px 0' }}>
                                            <Spin />
                                        </div>
                                    ) : recentActivities.length === 0 ? (
                                        <div style={{ textAlign: 'center', padding: '40px 0' }}>
                                            <Text type="secondary">No recent activity</Text>
                                        </div>
                                    ) : (
                                        <>
                                            <div style={{
                                                maxHeight: showAllActivities ? '400px' : 'auto',
                                                overflowY: showAllActivities ? 'auto' : 'visible',
                                                overflowX: 'hidden'
                                            }}>
                                                <List
                                                    itemLayout="horizontal"
                                                    dataSource={showAllActivities ? recentActivities : recentActivities.slice(0, 4)}
                                                    renderItem={(activity) => {
                                                        const iconConfig = getActivityIcon(activity.activityType, activity.action);
                                                        const IconComponent = iconConfig.icon;
                                                        const relativeTime = ActivityService.formatRelativeTime(activity.createdAt);

                                                        return (
                                                            <List.Item>
                                                                <List.Item.Meta
                                                                    avatar={
                                                                        <Avatar
                                                                            icon={<IconComponent />}
                                                                            style={{
                                                                                backgroundColor: `${iconConfig.color}20`,
                                                                                color: iconConfig.color
                                                                            }}
                                                                        />
                                                                    }
                                                                    title={
                                                                        <Text strong style={{ fontSize: 14 }}>
                                                                            {ActivityService.formatAction(activity.action)}
                                                                        </Text>
                                                                    }
                                                                    description={
                                                                        <Space direction="vertical" size={0}>
                                                                            <Text type="secondary" style={{ fontSize: 12 }}>
                                                                                {activity.entityName}
                                                                            </Text>
                                                                            <Space size={4}>
                                                                                <ClockCircleOutlined style={{ fontSize: 10, color: '#bfbfbf' }} />
                                                                                <Text type="secondary" style={{ fontSize: 10 }}>
                                                                                    {relativeTime}
                                                                                </Text>
                                                                            </Space>
                                                                        </Space>
                                                                    }
                                                                />
                                                            </List.Item>
                                                        );
                                                    }}
                                                />
                                            </div>
                                            {recentActivities.length > 4 && (
                                                <Button
                                                    type="link"
                                                    block
                                                    style={{ marginTop: 16 }}
                                                    onClick={() => setShowAllActivities(!showAllActivities)}
                                                >
                                                    {showAllActivities ? 'Less...' : `More... (${recentActivities.length})`}
                                                </Button>
                                            )}
                                        </>
                                    )}
                                </Card>
                            </Col>
                        </Row>
                    </div>
                </Content>
            </Layout>
        </Layout>
    );
}
