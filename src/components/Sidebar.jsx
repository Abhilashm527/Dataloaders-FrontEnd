import React from 'react';
import { Flex, Layout, Space } from 'antd';
import {
  HomeOutlined,
  AppstoreOutlined,
  SettingOutlined,
  CodeOutlined,
  DatabaseOutlined,
  TeamOutlined,
  TableOutlined
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';

const { Sider } = Layout;

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => {
    if (path === '/applications') {
      return location.pathname === '/applications' || location.pathname.startsWith('/applications/');
    }
    return location.pathname === path;
  };

  return (
    <Sider
      width={50}
      style={{
        background: '#fff',
        borderRight: '1px solid #f0f0f0',
      }}
    >
      <div style={{ padding: '7px 0', textAlign: 'center' }}>
        <div style={{
          width: 32,
          height: 32,
          background: '#000',
          borderRadius: 6,
          margin: '0 auto 10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          fontWeight: 'bold',
          fontSize: 16
        }}>
          N
        </div>
      </div>

      <Space direction="vertical" style={{ width: '100%', padding: '0 8px' }} size={8}>
        {/* Home Button */}
        <div
          onClick={() => navigate('/')}
          style={{
            width: '100%',
            height: 36,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            borderRadius: 8,
            border: isActive('/') ? '2px solid #1677ff' : '2px solid transparent',
            background: isActive('/') ? '#e6f7ff' : 'transparent',
            transition: 'all 0.3s'
          }}
          title="Home"
        >
          <HomeOutlined style={{ fontSize: 18, color: isActive('/') ? '#1677ff' : '#000' }} />
        </div>

        {/* Apps Button */}
        <div
          onClick={() => navigate('/applications')}
          style={{
            width: '100%',
            height: 36,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            borderRadius: 8,
            border: isActive('/applications') ? '2px solid #1677ff' : '2px solid transparent',
            background: isActive('/applications') ? '#e6f7ff' : 'transparent',
            transition: 'all 0.3s'
          }}
          title="Applications"
        >
          <AppstoreOutlined style={{ fontSize: 18, color: isActive('/applications') ? '#1677ff' : '#000' }} />
        </div>

        {/* Data Tables Button */}
        <div
          onClick={() => navigate('/data-tables')}
          style={{
            width: '100%',
            height: 36,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            borderRadius: 8,
            border: isActive('/data-tables') ? '2px solid #1677ff' : '2px solid transparent',
            background: isActive('/data-tables') ? '#e6f7ff' : 'transparent',
            transition: 'all 0.3s'
          }}
          title="Data Tables"
        >
          <TableOutlined style={{ fontSize: 18, color: isActive('/data-tables') ? '#1677ff' : '#000' }} />
        </div>
      </Space>
    </Sider>
  );
}