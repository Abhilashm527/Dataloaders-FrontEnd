import React, { useState } from 'react';
import { Layout } from 'antd';
import { 
  UserOutlined, 
  AppstoreOutlined,
  LockOutlined,
  BellOutlined,
  SafetyOutlined
} from '@ant-design/icons';
import Sidebar from '../Sidebar';
import AppHeader from '../AppHeader';
import ProfileInformation from './ProfileInformation';
import YourWorkspaces from './YourWorkspaces';
import SecuritySettings from './SecuritySettings';
import NotificationSettings from './NotificationSettings';
import PrivacySettings from './PrivacySettings';

const { Content } = Layout;

export default function Profile() {
  const [selectedMenuItem, setSelectedMenuItem] = useState('profile');

  const menuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: 'Profile'
    },
    {
      key: 'workspaces',
      icon: <AppstoreOutlined />,
      label: 'Your Workspaces'
    },
    {
      key: 'security',
      icon: <LockOutlined />,
      label: 'Security'
    },
    {
      key: 'notifications',
      icon: <BellOutlined />,
      label: 'Notifications'
    },
    {
      key: 'privacy',
      icon: <SafetyOutlined />,
      label: 'Privacy'
    }
  ];

  const renderContent = () => {
    switch (selectedMenuItem) {
      case 'profile':
        return <ProfileInformation />;
      case 'workspaces':
        return <YourWorkspaces />;
      case 'security':
        return <SecuritySettings />;
      case 'notifications':
        return <NotificationSettings />;
      case 'privacy':
        return <PrivacySettings />;
      default:
        return <ProfileInformation />;
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sidebar />
      
      <Layout>
        <AppHeader />
        
        <Content style={{ padding: 0, background: '#fff', display: 'flex', height: 'calc(100vh - 64px)' }}>
          {/* Ultra Compact Left Menu */}
          <div style={{ 
            width: 200, 
            borderRight: '1px solid #e8e8e8', 
            display: 'flex', 
            flexDirection: 'column',
            background: '#fafafa',
            overflow: 'auto',
            padding: '16px 0'
          }}>
            <div style={{ padding: '0 16px 12px 16px' }}>
              <h3 style={{ fontSize: 13, margin: 0, fontWeight: 600, color: '#595959' }}>
                General
              </h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {menuItems.map((item) => (
                <div
                  key={item.key}
                  onClick={() => setSelectedMenuItem(item.key)}
                  style={{
                    padding: '8px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    cursor: 'pointer',
                    background: selectedMenuItem === item.key ? '#fff' : 'transparent',
                    borderLeft: selectedMenuItem === item.key ? '3px solid #1677ff' : '3px solid transparent',
                    color: selectedMenuItem === item.key ? '#1677ff' : '#595959',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    if (selectedMenuItem !== item.key) {
                      e.currentTarget.style.background = '#f5f5f5';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedMenuItem !== item.key) {
                      e.currentTarget.style.background = 'transparent';
                    }
                  }}
                >
                  <div style={{ fontSize: 14 }}>
                    {item.icon}
                  </div>
                  <span style={{ 
                    fontSize: 13, 
                    fontWeight: selectedMenuItem === item.key ? 500 : 400
                  }}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Ultra Compact Right Content */}
          <div style={{ flex: 1, overflow: 'auto', padding: '24px 32px', background: '#fff' }}>
            <div style={{ maxWidth: 800 }}>
              {renderContent()}
            </div>
          </div>
        </Content>
      </Layout>
    </Layout>
  );
}