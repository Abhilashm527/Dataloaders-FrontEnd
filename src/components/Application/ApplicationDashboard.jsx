
import React, { useState, useEffect } from 'react';
import {
    Card, Row, Col, Typography, Tag, Space, Button, Table, Tabs,
    Tooltip, Badge, Statistic, Input, Select, DatePicker, Modal,
    Dropdown, Progress, Avatar, Timeline, Empty, Spin, Radio, message, Popconfirm
} from 'antd';
import dayjs from 'dayjs';
import {
    RocketOutlined,
    ClockCircleOutlined,
    CheckCircleOutlined,
    SyncOutlined,
    CloseCircleOutlined,
    PlayCircleOutlined,
    CalendarOutlined,
    UserOutlined,
    FileTextOutlined,
    HistoryOutlined,
    DeploymentUnitOutlined,
    PlusOutlined,
    EditOutlined,
    SearchOutlined,
    FilterOutlined,
    DownloadOutlined,
    ReloadOutlined,
    PauseCircleOutlined,
    ExclamationCircleOutlined,
    WarningOutlined,
    EyeOutlined,
    SettingOutlined,
    LineChartOutlined,
    DatabaseOutlined,
    ApiOutlined,
    ThunderboltOutlined,
    TeamOutlined,
    BellOutlined,
    MoreOutlined,
    StopOutlined,
    DeleteOutlined,
    CopyOutlined,
    AppstoreOutlined,
    BarsOutlined,
    PieChartOutlined
} from '@ant-design/icons';
import DataflowService from '../../services/DataflowService';

const { Title, Text, Paragraph } = Typography;
const { RangePicker } = DatePicker;



const ApplicationDashboard = ({ application, allChildren, onAction }) => {
    const [deployments, setDeployments] = useState([]);
    const [runningJobsList, setRunningJobsList] = useState([]);
    const [runHistoryList, setRunHistoryList] = useState([]);
    const [loadingDeployments, setLoadingDeployments] = useState(false);
    const [loadingRunHistory, setLoadingRunHistory] = useState(false);
    const [runHistorySearchText, setRunHistorySearchText] = useState('');
    const [selectedDate, setSelectedDate] = useState(null);
    const [activeTab, setActiveTab] = useState('overview');
    const [searchText, setSearchText] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [selectedDeployment, setSelectedDeployment] = useState(null);
    const [isModalVisible, setIsModalVisible] = useState(false);

    // System Health Stats State
    const [healthStats, setHealthStats] = useState(null);
    const [healthTimeRange, setHealthTimeRange] = useState('24h');
    const [healthCustomRange, setHealthCustomRange] = useState([dayjs().subtract(1, 'day'), dayjs()]);
    const [loadingHealthStats, setLoadingHealthStats] = useState(false);
    const [healthViewType, setHealthViewType] = useState('bar');

    // Run Modal State
    const [runModalVisible, setRunModalVisible] = useState(false);
    const [runModalLoading, setRunModalLoading] = useState(false);
    const [runModalRecord, setRunModalRecord] = useState(null);
    const [runTimer, setRunTimer] = useState(0);
    const [runStatus, setRunStatus] = useState('confirm'); // confirm, running, success, error
    const [runResult, setRunResult] = useState(null);
    const [timerInterval, setTimerInterval] = useState(null);

    // Logs Modal State
    const [logsModalVisible, setLogsModalVisible] = useState(false);
    const [logsContent, setLogsContent] = useState('');
    const [loadingLogs, setLoadingLogs] = useState(false);

    const dataflowsSection = allChildren?.find(c => c.itemType === 'DATAFLOWS');
    const allDataflows = dataflowsSection?.children || [];

    useEffect(() => {
        if (application?.id) {
            fetchDeployments();
            fetchRunningJobs();
            fetchRunHistory();
            fetchHealthStats();
        }
    }, [application?.id]);

    useEffect(() => {
        if (application?.id) {
            fetchHealthStats();
        }
    }, [healthTimeRange, healthCustomRange]);

    const fetchDeployments = async () => {
        setLoadingDeployments(true);
        try {
            if (application?.id) {
                const data = await DataflowService.getDeploymentsByAppId(application.id);
                const sortedData = (Array.isArray(data) ? data : (data?.data || [])).sort((a, b) => b.createdAt - a.createdAt);
                setDeployments(sortedData);
            }
        } catch (error) {
            console.error('Failed to fetch deployments:', error);
        } finally {
            setLoadingDeployments(false);
        }
    };

    const fetchRunningJobs = async () => {
        try {
            if (application?.id) {
                const data = await DataflowService.getRunningJobsByAppId(application.id);
                const list = Array.isArray(data) ? data : [];
                // Sort: Running jobs first, then by nextRun
                const sortedList = list.sort((a, b) => {
                    if (a.inProgress === b.inProgress) {
                        return new Date(a.nextRun) - new Date(b.nextRun);
                    }
                    return a.inProgress ? -1 : 1;
                });
                setRunningJobsList(sortedList);
            }
        } catch (error) {
            console.error('Failed to fetch running jobs:', error);
        }
    };

    const fetchRunHistory = async (date = null) => {
        try {
            if (application?.id) {
                setLoadingRunHistory(true);
                const data = await DataflowService.getRunHistoryByAppId(application.id, date);
                setRunHistoryList(Array.isArray(data) ? data : []);
            }
        } catch (error) {
            console.error('Failed to fetch run history:', error);
        } finally {
            setLoadingRunHistory(false);
        }
    };

    const fetchHealthStats = async () => {
        if (!application?.id) return;
        setLoadingHealthStats(true);
        try {
            let start, end;
            const now = dayjs();

            if (healthTimeRange === '24h') {
                start = now.subtract(24, 'hour');
                end = now;
            } else if (healthTimeRange === '48h') {
                start = now.subtract(48, 'hour');
                end = now;
            } else if (healthTimeRange === 'today') {
                start = now.startOf('day');
                end = now;
            } else if (healthTimeRange === 'custom' && healthCustomRange && healthCustomRange[0] && healthCustomRange[1]) {
                start = healthCustomRange[0];
                end = healthCustomRange[1];
            } else {
                // Default to 24h if something is wrong
                start = now.subtract(24, 'hour');
                end = now;
            }

            const stats = await DataflowService.getSystemHealthStats(
                application.id,
                start.format('YYYY-MM-DD HH:mm:ss.SSS'),
                end.format('YYYY-MM-DD HH:mm:ss.SSS')
            );
            setHealthStats(stats);
        } catch (error) {
            console.error('Failed to fetch health stats:', error);
        } finally {
            setLoadingHealthStats(false);
        }
    };

    const formatTime = (timestamp) => {
        if (!timestamp) return '-';
        return new Date(timestamp * 1000).toLocaleString();
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'SUCCESS':
            case 'COMPLETED': return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
            case 'RUNNING': return <SyncOutlined spin style={{ color: '#1890ff' }} />;
            case 'FAILED': return <CloseCircleOutlined style={{ color: '#ff4d4f' }} />;
            case 'WARNING': return <WarningOutlined style={{ color: '#faad14' }} />;
            case 'PAUSED': return <PauseCircleOutlined style={{ color: '#1890ff' }} />;
            case 'QUEUED': return <ClockCircleOutlined style={{ color: '#8c8c8c' }} />;
            default: return <ClockCircleOutlined style={{ color: '#faad14' }} />;
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'SUCCESS':
            case 'COMPLETED': return 'success';
            case 'RUNNING': return 'processing';
            case 'FAILED': return 'error';
            case 'WARNING': return 'warning';
            case 'PAUSED': return 'default';
            case 'QUEUED': return 'default';
            default: return 'default';
        }
    };

    // Statistics
    const stats = {
        totalDeployments: deployments.length,
        activeDeployments: deployments.filter(d => d.active || d.isActive).length,
        scheduledJobs: deployments.filter(d => (d.schedule || d.isSchedule) && (d.active || d.isActive)).length,
        totalDataflows: allDataflows.length,
        successRate: 87.5,
        runningJobs: runningJobsList.filter(j => j.inProgress).length,
        failedToday: runHistoryList.filter(r => r.exitCode === 'FAILED').length,
        avgDuration: '3m 24s'
    };

    // Action handlers
    const handleRunDeployment = (record) => {
        setRunModalRecord(record);
        setRunStatus('confirm');
        setRunTimer(0);
        setRunResult(null);
        setRunModalVisible(true);
    };

    const handleRunConfirm = async () => {
        if (!runModalRecord) return;

        setRunStatus('running');
        setRunModalLoading(true);
        setRunTimer(0);

        // Start timer
        const interval = setInterval(() => {
            setRunTimer(prev => prev + 1);
        }, 1000);
        setTimerInterval(interval);

        try {
            console.log('Running deployment:', runModalRecord);
            const response = await DataflowService.runJob(runModalRecord.jobId);

            clearInterval(interval);
            setTimerInterval(null);
            setRunModalLoading(false);

            if (response.code === 200) {
                // Fetch detailed status using the returned execution ID
                try {
                    // response.data contains { jobId: ... }
                    const executionId = response.data?.jobId || response.data;
                    // If executionId is still an object (shouldn't be if we use .jobId), try to handle it
                    const idToFetch = typeof executionId === 'object' ? executionId.jobId : executionId;

                    const statusData = await DataflowService.getJobExecutionStatus(idToFetch);
                    setRunResult(statusData.data); // Should contain JobExecution
                } catch (err) {
                    console.error('Failed to fetch execution details', err);
                    const fallbackId = response.data?.jobId || 'UNKNOWN';
                    setRunResult({ JobExecution: { id: fallbackId, status: 'UNKNOWN' } });
                }

                setRunStatus('success');
                fetchRunningJobs();
                message.success('Job triggered successfully');
            } else {
                setRunStatus('error');
                setRunResult(response.message || 'Failed to trigger job');
            }
        } catch (error) {
            clearInterval(interval);
            setTimerInterval(null);
            setRunModalLoading(false);
            setRunStatus('error');
            setRunResult('Failed to trigger job');
            console.error('Failed to trigger job:', error);
        }
    };

    const handleRunModalCancel = () => {
        if (timerInterval) {
            clearInterval(timerInterval);
            setTimerInterval(null);
        }
        setRunModalVisible(false);
        setRunModalRecord(null);
        setRunStatus('confirm');
    };

    const handleViewRunDetails = (record) => {
        setSelectedDeployment(record);
        setIsModalVisible(true);
    };

    const handlePauseRun = (record) => {
        console.log('Pausing run:', record);
    };

    const handleStopRun = (record) => {
        console.log('Stopping run:', record);
    };

    const handleViewLogs = async (record) => {
        if (!record) return;

        // Use jobId as execution ID, fallback to id if available
        const executionId = record.jobId || record.id;
        if (!executionId) {
            message.error('No execution ID found for this run');
            return;
        }

        setLogsModalVisible(true);
        setLoadingLogs(true);
        setLogsContent('');

        try {
            const logs = await DataflowService.getJobLogs(executionId);
            // Handle different log formats (string, object, array)
            let formattedLogs = '';
            if (typeof logs === 'string') {
                formattedLogs = logs;
            } else if (Array.isArray(logs)) {
                formattedLogs = logs.join('\n');
            } else if (typeof logs === 'object') {
                formattedLogs = JSON.stringify(logs, null, 2);
            } else {
                formattedLogs = 'No logs available or invalid format.';
            }
            setLogsContent(formattedLogs || 'No logs found.');
        } catch (error) {
            console.error('Failed to fetch logs:', error);
            setLogsContent('Failed to load logs. Please try again.');
        } finally {
            setLoadingLogs(false);
        }
    };

    const handleRemoveFromSchedule = async (jobId) => {
        try {
            await DataflowService.removeJobFromSchedule(jobId);
            message.success('Job removed from schedule');
            fetchRunningJobs(); // Refresh the list
        } catch (error) {
            console.error('Failed to remove job from schedule:', error);
            message.error('Failed to remove job from schedule');
        }
    };

    // --- Columns Definitions ---
    const deploymentColumns = [
        {
            title: 'Deployment',
            dataIndex: 'deployName',
            key: 'deployName',
            width: 280,
            render: (text, record) => (
                <Space direction="vertical" size={0}>
                    <Text strong style={{ fontSize: '13px' }}>{text}</Text>
                    <Space size={8} split={<Text type="secondary">|</Text>}>
                        <Text type="secondary" style={{ fontSize: '11px' }}>Deploy: {record.deployId?.substring(0, 8)}</Text>
                        <Text type="secondary" style={{ fontSize: '11px' }}>Job: {record.jobId?.substring(0, 8)}</Text>
                    </Space>
                </Space>
            ),
        },
        {
            title: 'Trigger Type',
            key: 'trigger',
            width: 140,
            render: (_, record) => (
                record.schedule ? (
                    <Tooltip title={`Schedule: ${record.scheduleExpression} `}>
                        <Tag icon={<CalendarOutlined />} color="blue">
                            Scheduled
                        </Tag>
                    </Tooltip>
                ) : (
                    <Tag icon={<UserOutlined />} color="purple">
                        Manual
                    </Tag>
                )
            ),
        },
        {
            title: 'Status',
            dataIndex: 'active',
            key: 'active',
            width: 100,
            render: (active, record) => {
                const isActive = active !== undefined ? active : record.isActive;
                return (
                    <Badge
                        status={isActive ? 'success' : 'default'}
                        text={isActive ? 'Active' : 'Inactive'}
                    />
                );
            },
        },
        {
            title: 'Created',
            dataIndex: 'createdAt',
            key: 'createdAt',
            width: 160,
            render: (ts) => <Text type="secondary" style={{ fontSize: '12px' }}>{formatTime(ts)}</Text>,
        },
        {
            title: 'Actions',
            key: 'action',
            width: 120,
            fixed: 'right',
            render: (_, record) => (
                <Space size="small">
                    <Tooltip title="Trigger Manual Run">
                        <Button
                            type="text"
                            size="small"
                            icon={<PlayCircleOutlined style={{ color: '#1890ff' }} />}
                            onClick={() => handleRunDeployment(record)}
                        />
                    </Tooltip>
                    <Tooltip title="View Details">
                        <Button
                            type="text"
                            size="small"
                            icon={<EyeOutlined />}
                            onClick={() => handleViewRunDetails(record)}
                        />
                    </Tooltip>
                    <Dropdown
                        menu={{
                            items: [
                                { key: 'edit', label: 'Edit', icon: <EditOutlined /> },
                                { key: 'copy', label: 'Duplicate', icon: <CopyOutlined /> },
                                { key: 'delete', label: 'Delete', icon: <DeleteOutlined />, danger: true },
                            ],
                        }}
                    >
                        <Button type="text" size="small" icon={<MoreOutlined />} />
                    </Dropdown>
                </Space>
            ),
        },
    ];

    const designColumns = [
        {
            title: 'Dataflow Name',
            dataIndex: 'name',
            key: 'name',
            width: 280,
            render: (text, record) => (
                <Space direction="vertical" size={0}>
                    <Text strong style={{ fontSize: '13px' }}>{text}</Text>
                    <Text type="secondary" style={{ fontSize: '11px' }}>ID: {record.id}</Text>
                </Space>
            ),
        },
        {
            title: 'Version',
            key: 'version',
            width: 100,
            render: (_, record) => (
                <Tag color="geekblue">{record.publishedVersion || 'Draft'}</Tag>
            )
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            width: 120,
            render: (status) => (
                <Tag color={status === 'PUBLISHED' ? 'green' : 'orange'}>
                    {status || 'DRAFT'}
                </Tag>
            ),
        },
        {
            title: 'Last Modified',
            dataIndex: 'updatedAt',
            key: 'updatedAt',
            width: 160,
            render: (text) => (
                <Text type="secondary" style={{ fontSize: '12px' }}>
                    {text ? new Date(text).toLocaleString() : '-'}
                </Text>
            ),
        },
        {
            title: 'Actions',
            key: 'action',
            width: 120,
            render: (_, record) => (
                <Space size="small">
                    <Button
                        size="small"
                        type="link"
                        icon={<EditOutlined />}
                        onClick={() => onAction && onAction('openDataflow', record)}
                    >
                        Edit
                    </Button>
                    <Dropdown
                        menu={{
                            items: [
                                { key: 'deploy', label: 'Deploy', icon: <RocketOutlined /> },
                                { key: 'history', label: 'History', icon: <HistoryOutlined /> },
                                { key: 'delete', label: 'Delete', icon: <DeleteOutlined />, danger: true },
                            ],
                        }}
                    >
                        <Button type="text" size="small" icon={<MoreOutlined />} />
                    </Dropdown>
                </Space>
            ),
        },
    ];

    const runColumns = [
        {
            title: 'Status',
            dataIndex: 'exitCode',
            key: 'status',
            width: 130,
            render: (status, record) => (
                <Space direction="vertical" size={0}>
                    <Tag
                        icon={getStatusIcon(status)}
                        color={getStatusColor(status)}
                    >
                        {status}
                    </Tag>
                </Space>
            ),
        },
        {
            title: 'Dataflow',
            dataIndex: 'config',
            key: 'config',
            width: 250,
            render: (text, record) => (
                <Space direction="vertical" size={0}>
                    <Text strong style={{ fontSize: '13px' }}>{text}</Text>
                    <Text type="secondary" style={{ fontSize: '11px' }}>Job ID: {record.jobId}</Text>
                </Space>
            ),
        },
        {
            title: 'Records',
            key: 'records',
            width: 100,
            render: (_, record) => (
                <Text style={{ fontSize: '12px', fontWeight: 500 }}>
                    {record.writeCount}
                </Text>
            )
        },
        {
            title: 'Duration',
            dataIndex: 'duration',
            key: 'duration',
            width: 120,
            render: (text) => (
                <Text style={{ fontSize: '12px', whiteSpace: 'nowrap' }}>
                    <ClockCircleOutlined style={{ marginRight: 4 }} />
                    {text}
                </Text>
            )
        },
        {
            title: 'Triggered By',
            dataIndex: 'schedulerId',
            key: 'schedulerId',
            width: 140,
            render: (text) => (
                <Space style={{ whiteSpace: 'nowrap' }}>
                    <CalendarOutlined />
                    <Text style={{ fontSize: '12px' }}>Scheduler: {text}</Text>
                </Space>
            )
        },
        {
            title: 'Start Time',
            dataIndex: 'startTime',
            key: 'startTime',
            width: 180,
            render: (text) => <Text type="secondary" style={{ fontSize: '12px', whiteSpace: 'nowrap' }}>{text ? new Date(text).toLocaleString() : '-'}</Text>
        },
        {
            title: 'Actions',
            key: 'action',
            width: 80,
            fixed: 'right',
            render: (_, record) => (
                <Button
                    type="text"
                    icon={<EyeOutlined />}
                    size="small"
                    onClick={() => {
                        setSelectedDeployment(record);
                        setIsModalVisible(true);
                    }}
                />
            ),
        },
    ];

    // Running Jobs Columns
    const runningJobsColumns = [
        {
            title: 'Config Name',
            dataIndex: 'config',
            key: 'config',
            width: 250,
            render: (text) => <Text strong style={{ fontSize: '13px' }}>{text}</Text>
        },
        {
            title: 'Job ID',
            dataIndex: 'id',
            key: 'id',
            width: 100,
            render: (text) => <Text type="secondary" style={{ fontSize: '12px' }}>{text}</Text>
        },
        {
            title: 'Status',
            key: 'status',
            width: 120,
            render: (_, record) => (
                <Tag color={record.inProgress ? 'blue' : 'cyan'} icon={record.inProgress ? <SyncOutlined spin /> : <CalendarOutlined />}>
                    {record.inProgress ? 'Running' : 'Scheduled'}
                </Tag>
            )
        },
        {
            title: 'Auto Restart',
            dataIndex: 'autoRestart',
            key: 'autoRestart',
            width: 120,
            render: (val) => (
                <Badge status={val ? 'success' : 'default'} text={val ? 'Enabled' : 'Disabled'} />
            )
        },
        {
            title: 'Next Run',
            dataIndex: 'nextRun',
            key: 'nextRun',
            width: 180,
            render: (text) => <Text style={{ fontSize: '12px' }}>{text || '-'}</Text>
        },
        {
            title: 'Last Run Info',
            key: 'lastRun',
            width: 200,
            render: (_, record) => {
                if (!record.lastRun) return <Text type="secondary">-</Text>;
                return (
                    <Space direction="vertical" size={0}>
                        <Text style={{ fontSize: '11px' }}>Exit Code: {record.lastExitCode}</Text>
                        <Text style={{ fontSize: '11px' }}>Read: {record.lastReadCount || 0} | Write: {record.lastWriteCount || 0}</Text>
                    </Space>
                );
            }
        },
        {
            title: 'Actions',
            key: 'action',
            width: 100,
            render: (_, record) => (
                <Space>
                    <Tooltip title="Trigger Manual Run">
                        <Button
                            type="text"
                            size="small"
                            icon={<PlayCircleOutlined style={{ color: '#1890ff' }} />}
                            onClick={() => handleRunDeployment({ ...record, deployName: record.config, jobId: record.id })}
                        />
                    </Tooltip>
                    {!record.inProgress && (
                        <Tooltip title="Remove from Schedule">
                            <Popconfirm
                                title="Remove from schedule?"
                                onConfirm={() => handleRemoveFromSchedule(record.id)}
                                okText="Yes"
                                cancelText="No"
                            >
                                <Button
                                    type="text"
                                    size="small"
                                    icon={<DeleteOutlined style={{ color: '#ff4d4f' }} />}
                                />
                            </Popconfirm>
                        </Tooltip>
                    )}
                </Space>
            ),
        }
    ];

    // Overview Tab Content
    const OverviewContent = () => (
        <div style={{ padding: '24px', height: '100%', display: 'flex', flexDirection: 'column' }}>
            {/* Stats Cards */}
            <Row gutter={[16, 16]} style={{ marginBottom: 24, flexShrink: 0 }}>
                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic
                            title="Total Deployments"
                            value={stats.totalDeployments}
                            prefix={<RocketOutlined />}
                            valueStyle={{ color: '#1890ff' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic
                            title="Active Deployments"
                            value={stats.activeDeployments}
                            prefix={<CheckCircleOutlined />}
                            valueStyle={{ color: '#52c41a' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic
                            title="Success Rate"
                            value={healthStats ? healthStats.successRate : stats.successRate}
                            suffix="%"
                            prefix={<LineChartOutlined />}
                            valueStyle={{ color: '#52c41a' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card>
                        <Statistic
                            title="Running Jobs"
                            value={stats.runningJobs}
                            prefix={<SyncOutlined spin />}
                            valueStyle={{ color: '#1890ff' }}
                        />
                    </Card>
                </Col>
            </Row>

            {/* Quick Actions */}
            {/* <Card
                title={
                    <Space>
                        <ThunderboltOutlined />
                        <span>Quick Actions</span>
                    </Space>
                }
                style={{ marginBottom: 24 }}
            >
                <Space size="middle" wrap>
                    <Button type="primary" icon={<PlusOutlined />} onClick={() => onAction && onAction('createDataflow')}>
                        New Dataflow
                    </Button>
                    <Button icon={<RocketOutlined />}>
                        Deploy
                    </Button>
                    <Button icon={<HistoryOutlined />}>
                        View History
                    </Button>
                    <Button icon={<LineChartOutlined />}>
                        Analytics
                    </Button>
                    <Button icon={<SettingOutlined />}>
                        Settings
                    </Button>
                </Space>
            </Card> */}

            <Row gutter={16} style={{ flex: 1 }}>
                {/* Recent Activity */}
                <Col xs={24} lg={12} style={{ height: '100%' }}>
                    <Card
                        title={
                            <Space>
                                <HistoryOutlined />
                                <span>Recent Activity</span>
                            </Space>
                        }
                        style={{ height: '100%' }}
                    >
                        <Timeline
                            items={runHistoryList.slice(0, 5).map(run => ({
                                color: run.exitCode === 'SUCCESS' ? 'green' : run.exitCode === 'FAILED' ? 'red' : 'blue',
                                children: (
                                    <div>
                                        <div>
                                            <Text strong>{run.config}</Text>
                                            <Tag
                                                color={getStatusColor(run.exitCode)}
                                                style={{ marginLeft: 8 }}
                                            >
                                                {run.exitCode}
                                            </Tag>
                                        </div>
                                        <Text type="secondary" style={{ fontSize: '12px' }}>
                                            {run.startTime} • {run.duration}
                                        </Text>
                                        {run.error && (
                                            <div>
                                                <Text type="danger" style={{ fontSize: '12px' }}>
                                                    {run.error}
                                                </Text>
                                            </div>
                                        )}
                                    </div>
                                )
                            }))}
                        />
                    </Card>
                </Col>

                {/* System Health */}
                <Col xs={24} lg={12} style={{ height: '100%' }}>
                    <Card
                        title={
                            <Space>
                                <DatabaseOutlined />
                                <span>Application Stats</span>
                            </Space>
                        }
                        extra={
                            <Space>
                                <div style={{ marginRight: 8, display: 'flex', alignItems: 'center', backgroundColor: '#f5f5f5', borderRadius: 4, padding: 2 }}>
                                    <Tooltip title="Bar View">
                                        <div
                                            onClick={() => setHealthViewType('bar')}
                                            style={{
                                                padding: '2px 6px',
                                                cursor: 'pointer',
                                                borderRadius: 3,
                                                backgroundColor: healthViewType === 'bar' ? '#fff' : 'transparent',
                                                boxShadow: healthViewType === 'bar' ? '0 1px 2px rgba(0,0,0,0.1)' : 'none',
                                                display: 'flex',
                                                alignItems: 'center'
                                            }}
                                        >
                                            <BarsOutlined style={{ fontSize: 12, color: healthViewType === 'bar' ? '#1890ff' : '#8c8c8c' }} />
                                        </div>
                                    </Tooltip>
                                    <Tooltip title="Circle View">
                                        <div
                                            onClick={() => setHealthViewType('circle')}
                                            style={{
                                                padding: '2px 6px',
                                                cursor: 'pointer',
                                                borderRadius: 3,
                                                backgroundColor: healthViewType === 'circle' ? '#fff' : 'transparent',
                                                boxShadow: healthViewType === 'circle' ? '0 1px 2px rgba(0,0,0,0.1)' : 'none',
                                                display: 'flex',
                                                alignItems: 'center'
                                            }}
                                        >
                                            <PieChartOutlined style={{ fontSize: 12, color: healthViewType === 'circle' ? '#1890ff' : '#8c8c8c' }} />
                                        </div>
                                    </Tooltip>
                                </div>
                                <Select
                                    value={healthTimeRange}
                                    onChange={setHealthTimeRange}
                                    style={{ width: 110 }}
                                    size="small"
                                    bordered={false}
                                >
                                    <Select.Option value="today">Today</Select.Option>
                                    <Select.Option value="24h">Last 24h</Select.Option>
                                    <Select.Option value="48h">Last 48h</Select.Option>
                                    <Select.Option value="custom">Custom</Select.Option>
                                </Select>
                                {healthTimeRange === 'custom' && (
                                    <RangePicker
                                        value={healthCustomRange}
                                        onChange={setHealthCustomRange}
                                        showTime
                                        size="small"
                                        style={{ width: 240 }}
                                        allowClear={false}
                                    />
                                )}
                            </Space>
                        }
                        style={{ height: '100%' }}
                        styles={{ body: { height: 'calc(100% - 57px)', overflowY: 'auto' } }}
                    >
                        {loadingHealthStats ? (
                            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                                <Spin />
                            </div>
                        ) : healthStats ? (
                            healthViewType === 'bar' ? (
                                <Space direction="vertical" style={{ width: '100%' }} size="large">
                                    <div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                                            <Text>Active Dataflows</Text>
                                            <Space>
                                                <Text style={{ color: '#13c2c2' }}>{healthStats.activeDeployments} Active</Text>
                                                <Text type="secondary">|</Text>
                                                <Text style={{ color: '#faad14' }}>{healthStats.inactiveDeployments} Inactive</Text>
                                            </Space>
                                        </div>
                                        <Progress
                                            percent={healthStats.activeDeployments + healthStats.inactiveDeployments > 0 ? (healthStats.activeDeployments / (healthStats.activeDeployments + healthStats.inactiveDeployments)) * 100 : 0}
                                            strokeColor="#13c2c2"
                                            trailColor="#faad14"
                                            showInfo={false}
                                        />
                                    </div>
                                    <div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                                            <Text>Success Rate</Text>
                                            <Space>
                                                <Text style={{ color: '#52c41a' }}>{healthStats.successCount} Success</Text>
                                                <Text type="secondary">|</Text>
                                                <Text style={{ color: '#ff4d4f' }}>{healthStats.failureCount} Failed</Text>
                                            </Space>
                                        </div>
                                        <Progress
                                            percent={healthStats.successRate}
                                            strokeColor="#52c41a"
                                            trailColor="#ff4d4f"
                                            showInfo={false}
                                        />
                                    </div>
                                    <div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                                            <Text>Job Types</Text>
                                            <Space>
                                                <Text style={{ color: '#1890ff' }}>{healthStats.scheduledJobs} Scheduled</Text>
                                                <Text type="secondary">|</Text>
                                                <Text style={{ color: '#722ed1' }}>{healthStats.manualJobs} Manual</Text>
                                            </Space>
                                        </div>
                                        <Progress
                                            percent={healthStats.scheduledJobs + healthStats.manualJobs > 0 ? (healthStats.scheduledJobs / (healthStats.scheduledJobs + healthStats.manualJobs)) * 100 : 0}
                                            strokeColor="#1890ff"
                                            trailColor="#722ed1"
                                            showInfo={false}
                                        />
                                    </div>
                                    <Row gutter={16}>
                                        <Col span={12}>
                                            <Card size="small">
                                                <Statistic
                                                    title="Success Count"
                                                    value={healthStats.successCount}
                                                    valueStyle={{ fontSize: '18px', color: '#52c41a' }}
                                                />
                                            </Card>
                                        </Col>
                                        <Col span={12}>
                                            <Card size="small">
                                                <Statistic
                                                    title="Failure Count"
                                                    value={healthStats.failureCount}
                                                    valueStyle={{ fontSize: '18px', color: healthStats.failureCount > 0 ? '#ff4d4f' : '#52c41a' }}
                                                />
                                            </Card>
                                        </Col>
                                    </Row>
                                </Space>
                            ) : (
                                <Row gutter={[16, 24]} justify="center" style={{ marginTop: 16 }}>
                                    <Col span={8} style={{ textAlign: 'center' }}>
                                        <div style={{ marginBottom: 16 }}>
                                            <Text strong>Active Dataflows</Text>
                                        </div>
                                        <div style={{
                                            width: 120,
                                            height: 120,
                                            borderRadius: '50%',
                                            background: `conic-gradient(#13c2c2 0% ${(healthStats.activeDeployments + healthStats.inactiveDeployments > 0 ? (healthStats.activeDeployments / (healthStats.activeDeployments + healthStats.inactiveDeployments)) * 100 : 0)}%, #faad14 ${(healthStats.activeDeployments + healthStats.inactiveDeployments > 0 ? (healthStats.activeDeployments / (healthStats.activeDeployments + healthStats.inactiveDeployments)) * 100 : 0)}% 100%)`,
                                            margin: '0 auto',
                                            position: 'relative',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}>
                                            <span style={{ color: '#fff', fontSize: '20px', fontWeight: 'bold', textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>{healthStats.activeDeployments}</span>
                                        </div>
                                        <div style={{ marginTop: 12 }}>
                                            <Space direction="vertical" size={0}>
                                                <Text style={{ color: '#13c2c2', fontSize: '12px' }}>{healthStats.activeDeployments} Active</Text>
                                                <Text style={{ color: '#faad14', fontSize: '12px' }}>{healthStats.inactiveDeployments} Inactive</Text>
                                            </Space>
                                        </div>
                                    </Col>
                                    <Col span={8} style={{ textAlign: 'center' }}>
                                        <div style={{ marginBottom: 16 }}>
                                            <Text strong>Success Rate</Text>
                                        </div>
                                        <div style={{
                                            width: 120,
                                            height: 120,
                                            borderRadius: '50%',
                                            background: `conic-gradient(#52c41a 0% ${healthStats.successRate}%, #ff4d4f ${healthStats.successRate}% 100%)`,
                                            margin: '0 auto',
                                            position: 'relative',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}>
                                            <span style={{ color: '#fff', fontSize: '20px', fontWeight: 'bold', textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>{healthStats.successRate}%</span>
                                        </div>
                                        <div style={{ marginTop: 12 }}>
                                            <Space direction="vertical" size={0}>
                                                <Text style={{ color: '#52c41a', fontSize: '12px' }}>{healthStats.successCount} Success</Text>
                                                <Text style={{ color: '#ff4d4f', fontSize: '12px' }}>{healthStats.failureCount} Failed</Text>
                                            </Space>
                                        </div>
                                    </Col>
                                    <Col span={8} style={{ textAlign: 'center' }}>
                                        <div style={{ marginBottom: 16 }}>
                                            <Text strong>Job Types</Text>
                                        </div>
                                        <div style={{
                                            width: 120,
                                            height: 120,
                                            borderRadius: '50%',
                                            background: `conic-gradient(#1890ff 0% ${(healthStats.scheduledJobs + healthStats.manualJobs > 0 ? (healthStats.scheduledJobs / (healthStats.scheduledJobs + healthStats.manualJobs)) * 100 : 0)}%, #722ed1 ${(healthStats.scheduledJobs + healthStats.manualJobs > 0 ? (healthStats.scheduledJobs / (healthStats.scheduledJobs + healthStats.manualJobs)) * 100 : 0)}% 100%)`,
                                            margin: '0 auto',
                                            position: 'relative',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}>
                                            <span style={{ color: '#fff', fontSize: '20px', fontWeight: 'bold', textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>{healthStats.scheduledJobs}</span>
                                        </div>
                                        <div style={{ marginTop: 12 }}>
                                            <Space direction="vertical" size={0}>
                                                <Text style={{ color: '#1890ff', fontSize: '12px' }}>{healthStats.scheduledJobs} Scheduled</Text>
                                                <Text style={{ color: '#722ed1', fontSize: '12px' }}>{healthStats.manualJobs} Manual</Text>
                                            </Space>
                                        </div>
                                    </Col>
                                </Row>
                            )
                        ) : (
                            <Empty description="No health data available" />
                        )}
                    </Card>
                </Col>
            </Row>
        </div >
    );

    const handleRefreshStatus = async () => {
        const executionId = runResult?.JobExecution?.id;
        if (!executionId) return;

        setRunModalLoading(true);
        try {
            const statusData = await DataflowService.getJobExecutionStatus(executionId);
            setRunResult(statusData.data);
            message.success('Status updated');
        } catch (error) {
            console.error('Failed to refresh status:', error);
            message.error('Failed to refresh status');
        } finally {
            setRunModalLoading(false);
        }
    };

    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#f0f2f5' }}>
            {/* Enhanced Header */}
            <div style={{ padding: '20px 24px', background: '#fff', borderBottom: '1px solid #f0f0f0', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                <Row justify="space-between" align="middle">
                    <Col>
                        <Space size="large">
                            <div>
                                <Title level={3} style={{ margin: 0 }}>
                                    {application?.name || 'Data Platform'}
                                </Title>
                                <Text type="secondary">Application Dashboard</Text>
                            </div>
                            <Space size="large" style={{ marginLeft: 24 }}>
                                <Space size="small">
                                    <Badge count={stats.runningJobs} offset={[5, 0]}>
                                        <RocketOutlined style={{ fontSize: 20, color: '#1890ff' }} />
                                    </Badge>
                                    <div>
                                        <Text strong style={{ display: 'block' }}>{healthStats ? (healthStats.activeDeployments + healthStats.inactiveDeployments) : stats.totalDeployments}</Text>
                                        <Text type="secondary" style={{ fontSize: '12px' }}>Deployments</Text>
                                    </div>
                                </Space>
                                <Space size="small">
                                    <CalendarOutlined style={{ fontSize: 20, color: '#52c41a' }} />
                                    <div>
                                        <Text strong style={{ display: 'block' }}>{healthStats ? healthStats.scheduledJobs : stats.scheduledJobs}</Text>
                                        <Text type="secondary" style={{ fontSize: '12px' }}>Scheduled</Text>
                                    </div>
                                </Space>
                            </Space>
                        </Space>
                    </Col>
                    <Col>
                        <Space>
                            <Button icon={<BellOutlined />} />
                            <Button
                                type="primary"
                                icon={<PlusOutlined />}
                                onClick={() => onAction && onAction('createDataflow')}
                            >
                                New Dataflow
                            </Button>
                        </Space>
                    </Col>
                </Row>
            </div>

            {/* Main Content with Tabs */}
            <div style={{ flex: 1, padding: '1px', overflow: 'hidden' }}>
                <Card
                    bordered={false}
                    style={{ height: '100%', display: 'flex', flexDirection: 'column' }}
                    styles={{ body: { flex: 1, padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' } }}
                >
                    <Tabs
                        activeKey={activeTab}
                        onChange={setActiveTab}
                        tabBarStyle={{ padding: '0 24px', margin: 0 }}
                        style={{ height: '100%' }}
                        items={[
                            {
                                key: 'overview',
                                label: (
                                    <span>
                                        <LineChartOutlined style={{ marginRight: 8 }} />
                                        Overview
                                    </span>
                                ),
                                children: <OverviewContent />
                            },
                            {
                                key: 'deployments',
                                label: (
                                    <span>
                                        <DeploymentUnitOutlined style={{ marginRight: 8 }} />
                                        Deployments
                                    </span>
                                ),
                                children: (
                                    <div style={{ padding: '24px', height: '100%' }}>
                                        <Space style={{ marginBottom: 16, width: '100%', justifyContent: 'space-between' }}>
                                            <Space>
                                                <Input
                                                    placeholder="Search deployments..."
                                                    prefix={<SearchOutlined />}
                                                    style={{ width: 250 }}
                                                    value={searchText}
                                                    onChange={e => setSearchText(e.target.value)}
                                                />
                                                <Select
                                                    defaultValue="all"
                                                    style={{ width: 150 }}
                                                    value={statusFilter}
                                                    onChange={setStatusFilter}
                                                    options={[
                                                        { value: 'all', label: 'All Status' },
                                                        { value: 'active', label: 'Active' },
                                                        { value: 'inactive', label: 'Inactive' },
                                                    ]}
                                                />
                                            </Space>
                                            <Space>
                                                <Button icon={<ReloadOutlined />} onClick={fetchDeployments}>
                                                    Refresh
                                                </Button>
                                                <Button icon={<DownloadOutlined />}>
                                                    Export
                                                </Button>
                                            </Space>
                                        </Space>
                                        <Table
                                            dataSource={deployments}
                                            columns={deploymentColumns}
                                            rowKey="deployId"
                                            loading={loadingDeployments}
                                            pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `Total ${total} deployments` }}
                                            scroll={{ y: 'calc(100vh - 380px)', x: 'max-content' }}
                                        />
                                    </div>
                                ),
                            },
                            {
                                key: 'running_jobs',
                                label: (
                                    <span>
                                        <SyncOutlined spin={runningJobsList.some(j => j.inProgress)} style={{ marginRight: 8 }} />
                                        Running Jobs
                                    </span>
                                ),
                                children: (
                                    <div style={{ padding: '24px', height: '100%' }}>
                                        <Space style={{ marginBottom: 16, width: '100%', justifyContent: 'space-between' }}>
                                            <Space>
                                                <Input
                                                    placeholder="Search running jobs..."
                                                    prefix={<SearchOutlined />}
                                                    style={{ width: 250 }}
                                                />
                                            </Space>
                                            <Button icon={<ReloadOutlined />} onClick={fetchRunningJobs}>
                                                Refresh
                                            </Button>
                                        </Space>
                                        <Table
                                            dataSource={runningJobsList.filter(j => j.inProgress)}
                                            columns={runningJobsColumns}
                                            rowKey="id"
                                            size="small"
                                            pagination={{ pageSize: 10 }}
                                            scroll={{ y: 'calc(100vh - 380px)', x: 'max-content' }}
                                        />
                                    </div>
                                ),
                            },
                            {
                                key: 'scheduled_runs',
                                label: (
                                    <span>
                                        <CalendarOutlined style={{ marginRight: 8 }} />
                                        Scheduled Runs
                                    </span>
                                ),
                                children: (
                                    <div style={{ padding: '24px', height: '100%' }}>
                                        <Space style={{ marginBottom: 16, width: '100%', justifyContent: 'space-between' }}>
                                            <Space>
                                                <Input
                                                    placeholder="Search scheduled runs..."
                                                    prefix={<SearchOutlined />}
                                                    style={{ width: 250 }}
                                                />
                                            </Space>
                                            <Button icon={<ReloadOutlined />} onClick={fetchRunningJobs}>
                                                Refresh
                                            </Button>
                                        </Space>
                                        <Table
                                            dataSource={runningJobsList.filter(j => !j.inProgress)}
                                            columns={runningJobsColumns}
                                            rowKey="id"
                                            size="small"
                                            pagination={{ pageSize: 10 }}
                                            scroll={{ y: 'calc(100vh - 380px)', x: 'max-content' }}
                                        />
                                    </div>
                                ),
                            },
                            {
                                key: 'history',
                                label: (
                                    <span>
                                        <HistoryOutlined style={{ marginRight: 8 }} />
                                        Run History
                                    </span>
                                ),
                                children: (
                                    <div style={{ padding: '24px', height: '100%' }}>
                                        <Space style={{ marginBottom: 16, width: '100%', justifyContent: 'space-between' }}>
                                            <Input
                                                placeholder="Search run history..."
                                                prefix={<SearchOutlined />}
                                                style={{ width: 250 }}
                                                value={runHistorySearchText}
                                                onChange={e => setRunHistorySearchText(e.target.value)}
                                                allowClear
                                            />
                                            <Space>
                                                <DatePicker
                                                    value={selectedDate}
                                                    onChange={(date) => setSelectedDate(date)}
                                                    style={{ width: 150 }}
                                                    allowClear={true}
                                                    placeholder="All Time"
                                                />
                                                <Button
                                                    type="primary"
                                                    icon={<SearchOutlined />}
                                                    onClick={() => fetchRunHistory(selectedDate ? selectedDate.format('YYYY-MM-DD') : null)}
                                                    loading={loadingRunHistory}
                                                >
                                                    Search
                                                </Button>
                                            </Space>
                                        </Space>
                                        <Table
                                            dataSource={runHistoryList.filter(item =>
                                                item.config?.toLowerCase().includes(runHistorySearchText.toLowerCase()) ||
                                                item.jobId?.toString().includes(runHistorySearchText) ||
                                                item.exitCode?.toLowerCase().includes(runHistorySearchText.toLowerCase())
                                            )}
                                            columns={runColumns}
                                            rowKey="jobId"
                                            size="small"
                                            loading={loadingRunHistory}
                                            pagination={{ pageSize: 10 }}
                                            scroll={{ y: 'calc(100vh - 380px)', x: 'max-content' }}
                                        />
                                    </div>
                                ),
                            }
                        ]}
                    />
                </Card>
            </div >

            {/* Details Modal */}
            < Modal
                title={
                    < Space >
                        <EyeOutlined />
                        <span>Run Details</span>
                    </Space >
                }
                open={isModalVisible}
                onCancel={() => setIsModalVisible(false)}
                width={800}
                footer={
                    [
                        <Button key="close" onClick={() => setIsModalVisible(false)}>
                            Close
                        </Button>,
                        <Button
                            key="logs"
                            icon={<FileTextOutlined />}
                            onClick={() => {
                                setIsModalVisible(false);
                                handleViewLogs(selectedDeployment);
                            }}
                        >
                            View Logs
                        </Button>,
                        <Button
                            key="rerun"
                            type="primary"
                            icon={<ReloadOutlined />}
                            onClick={() => {
                                setIsModalVisible(false);
                                handleRunDeployment({
                                    ...selectedDeployment,
                                    deployName: selectedDeployment.config || selectedDeployment.deployName,
                                    jobId: selectedDeployment.jobId
                                });
                            }}
                        >
                            Rerun
                        </Button>,
                    ]}
            >
                {selectedDeployment && (
                    <div>
                        <Row gutter={[16, 16]}>
                            <Col span={12}>
                                <Text type="secondary">Job ID</Text>
                                <div><Text strong>{selectedDeployment.jobId || selectedDeployment.deployId || '-'}</Text></div>
                            </Col>
                            <Col span={12}>
                                <Text type="secondary">Dataflow Name</Text>
                                <div><Text strong>{selectedDeployment.config || selectedDeployment.deployName || '-'}</Text></div>
                            </Col>
                            <Col span={12}>
                                <Text type="secondary">Status</Text>
                                <div>
                                    <Tag color={getStatusColor(selectedDeployment.exitCode || selectedDeployment.status)}>
                                        {selectedDeployment.exitCode || selectedDeployment.status}
                                    </Tag>
                                </div>
                            </Col>
                            <Col span={12}>
                                <Text type="secondary">Duration</Text>
                                <div><Text>{selectedDeployment.duration || '-'}</Text></div>
                            </Col>
                            <Col span={12}>
                                <Text type="secondary">Start Time</Text>
                                <div><Text>{selectedDeployment.startTime ? new Date(selectedDeployment.startTime).toLocaleString() : '-'}</Text></div>
                            </Col>
                            <Col span={12}>
                                <Text type="secondary">End Time</Text>
                                <div><Text>{selectedDeployment.endTime ? new Date(selectedDeployment.endTime).toLocaleString() : '-'}</Text></div>
                            </Col>
                            <Col span={12}>
                                <Text type="secondary">Records Read</Text>
                                <div><Text>{selectedDeployment.readCount !== undefined ? selectedDeployment.readCount : '-'}</Text></div>
                            </Col>
                            <Col span={12}>
                                <Text type="secondary">Records Written</Text>
                                <div><Text>{selectedDeployment.writeCount !== undefined ? selectedDeployment.writeCount : '-'}</Text></div>
                            </Col>
                            <Col span={12}>
                                <Text type="secondary">Triggered By</Text>
                                <div>
                                    <Space>
                                        <CalendarOutlined />
                                        <Text>{selectedDeployment.schedulerId ? 'Scheduled' : 'Manual'}</Text>
                                    </Space>
                                </div>
                            </Col>
                            <Col span={12}>
                                <Text type="secondary">Dataloader ID</Text>
                                <div><Text>{selectedDeployment.dataloaderId || '-'}</Text></div>
                            </Col>
                            {selectedDeployment.error && (
                                <Col span={24}>
                                    <Text type="secondary">Error</Text>
                                    <div>
                                        <Alert
                                            message={selectedDeployment.error}
                                            type="error"
                                            showIcon
                                            style={{ marginTop: 8 }}
                                        />
                                    </div>
                                </Col>
                            )}
                        </Row>
                    </div>
                )}
            </Modal >
            {/* Run Deployment Modal */}
            <Modal
                title={
                    <Space>
                        {runStatus === 'running' && <SyncOutlined spin style={{ color: '#1890ff' }} />}
                        {runStatus === 'success' && <CheckCircleOutlined style={{ color: '#52c41a' }} />}
                        {runStatus === 'error' && <CloseCircleOutlined style={{ color: '#ff4d4f' }} />}
                        {runStatus === 'confirm' && <ExclamationCircleOutlined style={{ color: '#faad14' }} />}
                        <span>Run Deployment</span>
                    </Space>
                }
                open={runModalVisible}
                onCancel={handleRunModalCancel}
                footer={null}
                width={600}
                style={{ borderRadius: '4px', overflow: 'hidden' }}
                styles={{ body: { padding: '16px' } }}
                maskClosable={runStatus !== 'running'}
                closable={runStatus !== 'running'}
            >
                {runStatus === 'confirm' && (
                    <>
                        <Paragraph>
                            Do you want to run deployment <Text strong>"{runModalRecord?.deployName}"</Text>?
                        </Paragraph>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '24px' }}>
                            <Button onClick={handleRunModalCancel}>Cancel</Button>
                            <Button type="primary" onClick={handleRunConfirm}>Run</Button>
                        </div>
                    </>
                )}

                {runStatus === 'running' && (
                    <div style={{ textAlign: 'center', padding: '20px 0' }}>
                        <Spin size="large" />
                        <div style={{ marginTop: '16px' }}>
                            <Text strong style={{ fontSize: '16px' }}>Running...</Text>
                        </div>
                        <div style={{ marginTop: '8px' }}>
                            <Text type="secondary">{runTimer}s elapsed</Text>
                        </div>
                    </div>
                )}

                {runStatus === 'success' && (
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ marginBottom: '16px' }}>
                            <CheckCircleOutlined style={{ fontSize: '48px', color: '#52c41a' }} />
                        </div>
                        <Paragraph strong style={{ fontSize: '16px' }}>Job Completed</Paragraph>

                        {runResult?.JobExecution && (
                            <div style={{ textAlign: 'left', background: '#f5f5f5', padding: '16px', borderRadius: '8px', marginTop: '16px' }}>
                                <Row gutter={[16, 8]}>
                                    <Col span={12}>
                                        <Text type="secondary">Run ID</Text>
                                        <div><Text strong>{runResult.JobExecution.id}</Text></div>
                                    </Col>
                                    <Col span={12}>
                                        <Text type="secondary">Status</Text>
                                        <div>
                                            <Tag color={getStatusColor(runResult.JobExecution.status)}>
                                                {runResult.JobExecution.status}
                                            </Tag>
                                        </div>
                                    </Col>
                                    <Col span={12}>
                                        <Text type="secondary">Start Time</Text>
                                        <div><Text>{runResult.JobExecution.start}</Text></div>
                                    </Col>
                                    <Col span={12}>
                                        <Text type="secondary">Duration</Text>
                                        <div><Text>{runResult.JobExecution.runTime}</Text></div>
                                    </Col>
                                    <Col span={12}>
                                        <Text type="secondary">Read Count</Text>
                                        <div><Text>{runResult.JobExecution.readCount}</Text></div>
                                    </Col>
                                    <Col span={12}>
                                        <Text type="secondary">Write Count</Text>
                                        <div><Text>{runResult.JobExecution.writeCount}</Text></div>
                                    </Col>
                                </Row>
                            </div>
                        )}

                        <div style={{ marginTop: '24px' }}>
                            <Button
                                icon={<FileTextOutlined />}
                                onClick={() => {
                                    handleRunModalCancel();
                                    if (runResult?.JobExecution) {
                                        handleViewLogs({
                                            jobId: runResult.JobExecution.id,
                                            id: runResult.JobExecution.id
                                        });
                                    }
                                }}
                                style={{ marginRight: 8 }}
                            >
                                View Logs
                            </Button>
                            <Button
                                icon={<ReloadOutlined />}
                                onClick={handleRefreshStatus}
                                loading={runModalLoading}
                                style={{ marginRight: 8 }}
                            >
                                Refresh Status
                            </Button>
                            <Button type="primary" onClick={handleRunModalCancel}>Close</Button>
                        </div>
                    </div>
                )}

                {runStatus === 'error' && (
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ marginBottom: '16px' }}>
                            <CloseCircleOutlined style={{ fontSize: '48px', color: '#ff4d4f' }} />
                        </div>
                        <Paragraph strong style={{ fontSize: '16px', color: '#ff4d4f' }}>Failed to Trigger Job</Paragraph>
                        <Paragraph>{runResult}</Paragraph>
                        <Button onClick={handleRunModalCancel}>Close</Button>
                    </div>
                )}
            </Modal>

            {/* Logs Modal */}
            <Modal
                title={
                    <Space>
                        <FileTextOutlined />
                        <span>Execution Logs</span>
                        {selectedDeployment && <Text type="secondary" style={{ fontSize: '14px' }}>- {selectedDeployment.jobId || selectedDeployment.id}</Text>}
                    </Space>
                }
                open={logsModalVisible}
                onCancel={() => setLogsModalVisible(false)}
                width={900}
                footer={[
                    <Button key="copy" icon={<CopyOutlined />} onClick={() => {
                        navigator.clipboard.writeText(logsContent);
                        message.success('Logs copied to clipboard');
                    }}>
                        Copy
                    </Button>,
                    <Button key="close" type="primary" onClick={() => setLogsModalVisible(false)}>
                        Close
                    </Button>
                ]}
                styles={{ body: { padding: 0, height: '60vh' } }}
            >
                <div style={{
                    height: '100%',
                    overflow: 'auto',
                    padding: '16px',
                    background: '#1e1e1e',
                    color: '#d4d4d4',
                    fontFamily: 'Consolas, Monaco, "Andale Mono", "Ubuntu Mono", monospace',
                    fontSize: '12px',
                    whiteSpace: 'pre-wrap'
                }}>
                    {loadingLogs ? (
                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                            <Spin tip="Loading logs..." />
                        </div>
                    ) : (
                        logsContent
                    )}
                </div>
            </Modal>
        </div>
    );
};

export default ApplicationDashboard; 