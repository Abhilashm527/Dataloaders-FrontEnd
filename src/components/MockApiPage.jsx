import React, { useState, useEffect } from 'react';
import { Layout, Empty, Spin, Button } from 'antd';
import { 
  SendOutlined, 
  InboxOutlined, 
  ApiOutlined, 
  PlusOutlined,
  FolderOpenOutlined 
} from '@ant-design/icons';
import Sidebar from './Sidebar';
import AppHeader from './AppHeader';
import CollectionsPanel from './CollectionsPanel';
import RequestWindow from './RequestWindow';
import { useSpace } from './context/SpaceContext';

const { Content } = Layout;

export default function MockApiPage() {
  const [selectedRequest, setSelectedRequest] = useState(null);
  const { currentSpace, loading } = useSpace();

  // Reset selected request when space changes
  useEffect(() => {
    setSelectedRequest(null);
  }, [currentSpace?.id]);

  const handleSelectRequest = (request) => {
    setSelectedRequest(request);
  };

  // Loading state
  if (loading) {
    return (
      <Layout style={{ minHeight: '100vh' }}>
        <Sidebar />
        <Layout>
          <AppHeader />
          <Content style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 'calc(100vh - 64px)', background: '#fafafa' }}>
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
          <Content style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 'calc(100vh - 64px)', background: '#fafafa' }}>
            <div style={{ textAlign: 'center', maxWidth: 500 }}>
              <InboxOutlined style={{ fontSize: 80, color: '#d9d9d9', marginBottom: 24 }} />
              <h2 style={{ fontSize: 24, color: '#262626', marginBottom: 12, fontWeight: 600 }}>
                No Space Selected
              </h2>
              <p style={{ fontSize: 15, color: '#8c8c8c', marginBottom: 32, lineHeight: 1.6 }}>
                Select a space from the header dropdown to start working with Mock APIs, or create a new space to get started.
              </p>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                <Button type="primary" size="large" icon={<PlusOutlined />}>
                  Create Space
                </Button>
              </div>
            </div>
          </Content>
        </Layout>
      </Layout>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sidebar />
      
      <Layout>
        <AppHeader />
        
        <Content style={{ padding: 0, background: '#fff', display: 'flex', height: 'calc(100vh - 64px)' }}>
          {/* Collections Panel */}
          <CollectionsPanel 
            onSelectRequest={handleSelectRequest} 
            spaceId={currentSpace.id}
          />

          {/* Main Content - Request Window or Empty State */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            {selectedRequest ? (
              <RequestWindow 
                request={selectedRequest} 
                spaceId={currentSpace.id}
              />
            ) : (
              <div style={{ 
                flex: 1, 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                flexDirection: 'column',
                background: '#fafafa',
                padding: 40
              }}>
                <ApiOutlined style={{ fontSize: 72, color: '#d9d9d9', marginBottom: 24 }} />
                <h3 style={{ color: '#262626', fontSize: 20, marginBottom: 8, fontWeight: 600 }}>
                  No Request Selected
                </h3>
                <p style={{ color: '#8c8c8c', fontSize: 14, marginBottom: 32, maxWidth: 400, textAlign: 'center' }}>
                  Choose a request from <strong>{currentSpace.name}</strong> or create a new one to start testing your APIs
                </p>
                <Button type="primary" size="large" icon={<PlusOutlined />}>
                  Create New Request
                </Button>
              </div>
            )}
          </div>
        </Content>
      </Layout>
    </Layout>
  );
}