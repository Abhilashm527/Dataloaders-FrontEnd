// src/components/AppHeader.jsx
import React, { useState } from 'react';
import { Layout, Avatar, Dropdown, Space, Typography, Divider, Tag, Spin, Input, Breadcrumb } from 'antd';
import {
  UserOutlined,
  LogoutOutlined,
  SettingOutlined,
  TeamOutlined,
  DownOutlined,
  PlusOutlined,
  GlobalOutlined,
  SearchOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { useSpace } from './context/SpaceContext';

const { Header } = Layout;
const { Text } = Typography;

export default function AppHeader({ breadcrumbs }) {
  const navigate = useNavigate();
  const { user, logout, fetchUserInfo } = useAuth();
  const { spaces, currentSpace, switchSpace, loading } = useSpace();
  const [searchValue, setSearchValue] = useState('');

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleSearch = (value) => {
    console.log('Searching for:', value);
    // Implement your search logic here
  };

  const profileMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: 'Profile',
      onClick: async () => {
        await fetchUserInfo();
        navigate('/profile');
      },
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: 'Settings',
      onClick: () => navigate('/settings'),
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Logout',
      onClick: handleLogout,
      danger: true,
    },
  ];

  const workspaceMenuItems = [
    ...(spaces.length > 0 ? spaces.map((space) => ({
      key: space.id,
      icon: space.type === 'PERSONAL' ? <UserOutlined /> : <TeamOutlined />,
      label: (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minWidth: 200 }}>
          <span>{space.name}</span>
          {space.type === 'SHARED' && space.role && (
            <Tag
              color={space.role === 'OWNER' ? 'blue' : space.role === 'ADMIN' ? 'green' : 'default'}
              style={{ margin: 0, fontSize: 11 }}
            >
              {space.role}
            </Tag>
          )}
        </div>
      ),
      onClick: () => switchSpace(space.id),
    })) : []),
    ...(spaces.length > 0 ? [{
      type: 'divider',
    }] : []),
    {
      key: 'create-space',
      icon: <PlusOutlined />,
      label: 'Create New Space',
      onClick: () => navigate('/spaces/create'),
    },
  ];

  const getSpaceIcon = () => {
    if (!currentSpace) return <GlobalOutlined />;
    return currentSpace.type === 'PERSONAL' ? <UserOutlined /> : <TeamOutlined />;
  };

  return (
    <Header
      style={{
        background: '#fff',
        padding: '0 24px',
        borderBottom: '1px solid #f0f0f0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 50,
        position: 'relative'
      }}
    >
      {/* Left - Breadcrumbs */}
      <div style={{ flex: '0 0 auto', minWidth: breadcrumbs ? 'auto' : 0 }}>
        {breadcrumbs && (
          <>
            <style>
              {`
                .breadcrumb-link {
                  cursor: pointer;
                  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                  color: #595959;
                  display: inline-flex;
                  align-items: center;
                }
                .breadcrumb-link:hover {
                  color: #1677ff !important;
                  transform: scale(1.05);
                }
                .breadcrumb-link:active {
                  transform: scale(0.98);
                }
              `}
            </style>
            <Breadcrumb
              style={{
                fontSize: 13
              }}
              separator="/"
            >
              {breadcrumbs.map((crumb, index) => (
                <Breadcrumb.Item key={index}>
                  {crumb.onClick ? (
                    <span
                      onClick={crumb.onClick}
                      className="breadcrumb-link"
                    >
                      {crumb.icon && <span style={{ marginRight: 4 }}>{crumb.icon}</span>}
                      {crumb.label}
                    </span>
                  ) : (
                    <span style={{ color: '#262626', display: 'inline-flex', alignItems: 'center' }}>
                      {crumb.icon && <span style={{ marginRight: 4 }}>{crumb.icon}</span>}
                      {crumb.label}
                    </span>
                  )}
                </Breadcrumb.Item>
              ))}
            </Breadcrumb>
          </>
        )}
      </div>

      {/* Center - Global Search */}
      <div style={{ flex: '1 1 auto', maxWidth: 500, margin: '0 auto' }}>
        <Input
          placeholder="Search anything here..."
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          onPressEnter={() => handleSearch(searchValue)}
          prefix={<SearchOutlined style={{ color: '#8c8c8c', fontSize: 14 }} />}
          allowClear
          style={{
            borderRadius: 0,
            fontSize: 13,
            height: 30,
            border: '1px solid #d9d9d9'
          }}
        />
      </div>

      {/* Right side - Workspace & Profile */}
      <Space size={16} style={{ flex: '0 0 auto' }}>
        {/* Workspace Selector */}
        <Dropdown
          menu={{ items: workspaceMenuItems }}
          trigger={['click']}
          placement="bottomRight"
          disabled={loading}
        >
          <Space
            style={{
              cursor: loading ? 'not-allowed' : 'pointer',
              padding: '8px 12px',
              transition: 'background 0.2s',
              border: '1px solid #f0f0f0',
              opacity: loading ? 0.6 : 1,
              height: 50,
            }}
            onMouseEnter={(e) => {
              if (!loading) {
                e.currentTarget.style.background = '#f5f5f5';
              }
            }}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
          >
            {loading ? (
              <>
                <Spin size="small" />
                <Text style={{ fontSize: 14, color: '#8c8c8c' }}>Loading...</Text>
              </>
            ) : (
              <>
                {getSpaceIcon()}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                  <Text style={{ fontSize: 14, color: '#262626', fontWeight: 500 }}>
                    {currentSpace?.name || 'No Space'}
                  </Text>
                  {currentSpace?.type === 'SHARED' && (
                    <Text style={{ fontSize: 11, color: '#8c8c8c' }}>
                      {currentSpace.role} • {currentSpace.memberCount || 0} members
                    </Text>
                  )}
                  {!currentSpace && !loading && (
                    <Text style={{ fontSize: 11, color: '#ff4d4f' }}>
                      Click to create
                    </Text>
                  )}
                </div>
                {!loading && (
                  <DownOutlined style={{ fontSize: 12, color: '#8c8c8c' }} />
                )}
              </>
            )}
          </Space>
        </Dropdown>

        {/* Profile Icon */}
        <Dropdown menu={{ items: profileMenuItems }} trigger={['click']} placement="bottomRight">
          <Avatar
            style={{
              backgroundColor: '#667eea',
              cursor: 'pointer',
              transition: 'transform 0.2s',
            }}
            size="default"
            icon={<UserOutlined />}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            {user?.firstName?.charAt(0)?.toUpperCase() || 'U'}
          </Avatar>
        </Dropdown>
      </Space>
    </Header>
  );
}