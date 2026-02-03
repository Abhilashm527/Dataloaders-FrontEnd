import React, { useState } from 'react';
import { Table, Tag, Button, Tabs, Empty, Space, Dropdown } from 'antd';
import {
  HistoryOutlined,
  FileTextOutlined,
  DeploymentUnitOutlined,
  MoreOutlined,
  PlayCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  UserOutlined,
  EditOutlined,
  DeleteOutlined,
  RocketOutlined,
  DatabaseOutlined,
  PlusOutlined,
  ReloadOutlined
} from '@ant-design/icons';

const { TabPane } = Tabs;

export default function ContentPanel({
  application,
  component,
  contentData,
  loading,
  spaceName = 'Default Space',
  onResourceAdd,
  onDataflowRowClick,
  onRefresh
}) {
  const [activeTab, setActiveTab] = useState('history');

  if (!application) {
    return (
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        background: '#fff'
      }}>
        <FileTextOutlined style={{ fontSize: 48, color: '#d9d9d9', marginBottom: 12 }} />
        <h3 style={{ color: '#8c8c8c', fontSize: 14, marginBottom: 4 }}>No application selected</h3>
        <p style={{ color: '#bfbfbf', fontSize: 12 }}>
          Select an application to view details
        </p>
      </div>
    );
  }

  if (!component) {
    return (
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        background: '#fff',
        gap: 16
      }}>
        <div style={{ textAlign: 'center' }}>
          <DatabaseOutlined style={{ fontSize: 48, color: '#d9d9d9', marginBottom: 12 }} />
          <h3 style={{ color: '#8c8c8c', fontSize: 14, marginBottom: 4 }}>No component selected</h3>
          <p style={{ color: '#bfbfbf', fontSize: 12 }}>
            Select a component to view details or create a new one
          </p>
        </div>

        {onResourceAdd && (
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={onResourceAdd}
            size="large"
          >
            Create Resource
          </Button>
        )}
      </div>
    );
  }

  const getActionIcon = (action) => {
    switch (action.toLowerCase()) {
      case 'created application':
      case 'created dataflow':
      case 'created resource':
        return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
      case 'updated resource':
      case 'updated dataflow':
        return <EditOutlined style={{ color: '#1677ff' }} />;
      case 'deployed':
      case 'deployment succeeded':
        return <RocketOutlined style={{ color: '#52c41a' }} />;
      case 'deployment failed':
        return <CloseCircleOutlined style={{ color: '#ff4d4f' }} />;
      case 'started':
        return <PlayCircleOutlined style={{ color: '#1677ff' }} />;
      case 'drafted':
        return <FileTextOutlined style={{ color: '#8c8c8c' }} />;
      case 'published':
        return <DeploymentUnitOutlined style={{ color: '#722ed1' }} />;
      default:
        return <ClockCircleOutlined style={{ color: '#8c8c8c' }} />;
    }
  };

  const getActionColor = (action) => {
    switch (action.toLowerCase()) {
      case 'created application':
      case 'created dataflow':
      case 'created resource':
        return 'green';
      case 'updated resource':
      case 'updated dataflow':
        return 'blue';
      case 'deployed':
      case 'deployment succeeded':
        return 'green';
      case 'deployment failed':
        return 'red';
      case 'drafted':
        return 'default';
      case 'published':
        return 'purple';
      default:
        return 'default';
    }
  };

  const historyColumns = [
    {
      title: 'Time',
      dataIndex: 'time',
      key: 'time',
      width: '15%',
      render: (text) => (
        <span style={{ fontSize: 11, color: '#595959' }}>
          {new Date(text).toLocaleString()}
        </span>
      ),
    },
    {
      title: 'User',
      dataIndex: 'user',
      key: 'user',
      width: '12%',
      render: (text) => (
        <Space size={4}>
          <UserOutlined style={{ fontSize: 10, color: '#8c8c8c' }} />
          <span style={{ fontSize: 11, color: '#595959' }}>{text}</span>
        </Space>
      ),
    },
    {
      title: 'Action',
      dataIndex: 'action',
      key: 'action',
      width: '18%',
      render: (text) => (
        <Space size={4}>
          {getActionIcon(text)}
          <Tag color={getActionColor(text)} style={{ fontSize: 10, margin: 0 }}>
            {text}
          </Tag>
        </Space>
      ),
    },
    {
      title: 'Details',
      dataIndex: 'details',
      key: 'details',
      render: (text) => (
        <span style={{ fontSize: 11, color: '#595959' }}>{text}</span>
      ),
    },
  ];

  const menuItems = [
    {
      key: 'edit',
      label: 'Edit',
      icon: <EditOutlined style={{ fontSize: 12 }} />,
    },
    {
      key: 'deploy',
      label: 'Deploy',
      icon: <RocketOutlined style={{ fontSize: 12 }} />,
    },
    {
      type: 'divider',
    },
    {
      key: 'delete',
      label: 'Delete',
      icon: <DeleteOutlined style={{ fontSize: 12 }} />,
      danger: true,
    },
  ];

  // Dataflow-specific columns
  const dataflowColumns = [
    {
      title: 'Job Name',
      dataIndex: 'jobName',
      key: 'jobName',
      width: '25%',
      render: (text, record) => (
        <span
          style={{ fontSize: 13, color: '#1677ff', fontWeight: 600, cursor: 'pointer' }}
          onClick={(e) => {
            e.stopPropagation();
            if (onDataflowRowClick) {
              onDataflowRowClick(record);
            }
          }}
        >
          {text || 'Unnamed Job'}
        </span>
      ),
    },
    {
      title: 'Version',
      dataIndex: 'publishedVersion',
      key: 'publishedVersion',
      width: '12%',
      render: (text) => (
        <span style={{ fontSize: 12, color: '#595959' }}>{text || 'No version'}</span>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: '15%',
      render: (text, record) => {
        let color = 'default';
        let icon = <ClockCircleOutlined />;

        if (text === 'PUBLISHED') {
          color = 'purple';
          icon = <DeploymentUnitOutlined />;
        } else if (text === 'DRAFT') {
          color = 'default';
          icon = <FileTextOutlined />;
        } else if (text === 'DEPLOYED') {
          color = 'green';
          icon = <RocketOutlined />;
        }

        return (
          <Space size={4}>
            {React.cloneElement(icon, { style: { fontSize: 12 } })}
            <Tag color={color} style={{ fontSize: 11, margin: 0 }}>
              {text}
            </Tag>
          </Space>
        );
      },
    },
    {
      title: 'Created By',
      dataIndex: 'createdBy',
      key: 'createdBy',
      width: '15%',
      render: (text) => (
        <Space size={4}>
          <UserOutlined style={{ fontSize: 11, color: '#8c8c8c' }} />
          <span style={{ fontSize: 12, color: '#59559' }}>{text || 'Unknown'}</span>
        </Space>
      ),
    },
    {
      title: 'Created At',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: '18%',
      render: (timestamp) => (
        <span style={{ fontSize: 12, color: '#595959' }}>
          {new Date(timestamp * 1000).toLocaleString('en-US', {
            month: '2-digit',
            day: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
          })}
        </span>
      ),
    },
    {
      title: '',
      key: 'actions',
      width: '8%',
      render: (_, record) => (
        <Dropdown
          menu={{ items: menuItems }}
          trigger={['click']}
          placement="bottomRight"
        >
          <Button
            type="text"
            size="small"
            icon={<MoreOutlined />}
            style={{ fontSize: 12 }}
            onClick={(e) => e.stopPropagation()}
          />
        </Dropdown>
      ),
    },
  ];

  // Determine which columns to use based on component type
  const tableColumns = component?.itemType === 'DATAFLOWS' ? dataflowColumns : historyColumns;

  // Filter data based on active tab for dataflows
  const getFilteredData = () => {
    if (component?.itemType !== 'DATAFLOWS') {
      return contentData; // No filtering for non-dataflow components
    }

    switch (activeTab) {
      case 'history':
        return contentData; // Show all
      case 'drafted':
        return contentData.filter(item => item.status === 'DRAFT' || item.drafted === true);
      case 'published':
        return contentData.filter(item => item.status === 'PUBLISHED' || item.published === true);
      case 'deployed':
        return contentData.filter(item => item.status === 'DEPLOYED' || item.deployed === true);
      default:
        return contentData;
    }
  };

  const filteredData = getFilteredData();

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#fff' }}>
      {/* Header */}
      <div style={{
        padding: '12px 20px',
        borderBottom: '1px solid #e8e8e8',
        background: '#fafafa',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
            <h1 style={{ fontSize: 15, margin: 0, fontWeight: 600, color: '#262626' }}>{component.name}</h1>
          </div>
          <p style={{ margin: 0, color: '#8c8c8c', fontSize: 12 }}>
            {application.name} Dashboard
          </p>
        </div>

        <Space size="small">
          <Button
            size="small"
            icon={<ReloadOutlined />}
            style={{ fontSize: 12 }}
            onClick={onRefresh}
          >
            Refresh
          </Button>
        </Space>
      </div>

      {/* Tabs */}
      <div style={{ borderBottom: '1px solid #e8e8e8', background: '#fff' }}>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          size="small"
          style={{ paddingLeft: 20, paddingRight: 20, marginBottom: 0 }}
          items={[
            {
              key: 'history',
              label: (
                <span style={{ fontSize: 13, color: activeTab === 'history' ? '#1677ff' : '#595959' }}>
                  <HistoryOutlined style={{ marginRight: 6 }} />
                  All History
                </span>
              ),
            },
            {
              key: 'drafted',
              label: (
                <span style={{ fontSize: 13, color: activeTab === 'drafted' ? '#1677ff' : '#595959' }}>
                  <FileTextOutlined style={{ marginRight: 6 }} />
                  Drafted
                </span>
              ),
            },
            {
              key: 'published',
              label: (
                <span style={{ fontSize: 13, color: activeTab === 'published' ? '#1677ff' : '#595959' }}>
                  <DeploymentUnitOutlined style={{ marginRight: 6 }} />
                  Published
                </span>
              ),
            },
          ]}
        />
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflow: 'auto', padding: 20, background: '#fafafa' }}>
        <Table
          dataSource={filteredData}
          columns={tableColumns}
          rowKey={(record) => record.id || record.jobId || record.time}
          size="small"
          pagination={{
            pageSize: 20,
            size: 'small',
            showSizeChanger: true,
            showTotal: (total) => <span style={{ fontSize: 12 }}>{total} records</span>
          }}
          loading={loading}
          onRow={(record) => ({
            style: { cursor: 'default' }
          })}
          locale={{
            emptyText: (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={
                  <span style={{ fontSize: 12, color: '#8c8c8c' }}>
                    No history records found
                  </span>
                }
                style={{ padding: '40px 0' }}
              />
            )
          }}
          style={{ background: '#fff' }}
        />
      </div>
    </div>
  );
}