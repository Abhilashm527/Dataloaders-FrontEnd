import React from 'react';
import { Layout, Card, Button, Avatar, Space } from 'antd';
import { 
  HomeOutlined, 
  AppstoreOutlined, 
  SettingOutlined,
  ArrowRightOutlined,
  CodeOutlined 
} from '@ant-design/icons';

const { Header, Sider, Content } = Layout;

export default function MockNexusWelcome() {
  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* Minimal Sidebar */}
      <Sider
        width={64}
        style={{
          background: '#fff',
          borderRight: '1px solid #f0f0f0',
        }}
      >
        <div style={{ padding: '16px 0', textAlign: 'center' }}>
          <div style={{
            width: 40,
            height: 40,
            background: '#000',
            borderRadius: 8,
            margin: '0 auto 32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 'bold',
            fontSize: 20
          }}>
            N
          </div>
        </div>
        
        <Space direction="vertical" style={{ width: '100%' }} size={24}>
          <Button
            type="text"
            icon={<HomeOutlined style={{ fontSize: 24 }} />}
            style={{ width: '100%', height: 48 }}
          />
          <Button
            type="text"
            icon={<AppstoreOutlined style={{ fontSize: 24 }} />}
            style={{ width: '100%', height: 48 }}
          />
        </Space>

        <div style={{ position: 'absolute', bottom: 16, width: '100%', textAlign: 'center' }}>
          <Button
            type="text"
            icon={<SettingOutlined style={{ fontSize: 24 }} />}
            style={{ width: '100%', height: 48 }}
          />
        </div>
      </Sider>

      <Layout>
        {/* Header */}
        <Header
          style={{
            background: '#fff',
            padding: '0 24px',
            borderBottom: '1px solid #f0f0f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: 56
          }}
        >
          <div style={{ fontSize: 16, fontWeight: 500 }}>Mock Nexus</div>
          <Space size={16}>
            <Button type="text" icon={<AppstoreOutlined />} />
            <Avatar style={{ background: '#fadb14' }} size={36}>F</Avatar>
          </Space>
        </Header>

        {/* Main Content */}
        <Content style={{ padding: '30px 5px 5px 30px', background: '#fff' }}>
          <div style={{ maxWidth: 1000 }}>
            <h1 style={{ fontSize: 36, fontWeight: 600, marginBottom: 5 }}>
              Welcome to mock Nexus!
            </h1>
            
            <p style={{ fontSize: 15, color: '#595959', marginBottom: 20, lineHeight: 1.7 }}>
              Empower Your API Integration: Redefine how you design and deploy mock APIs with an innovative platform that enables dynamic workflows, interactive decision-based logic, and fully customizable responses. Elevate your development process with tools that streamline complexity and bring your ideas to life effortlessly.
            </p>

            {/* Mock APIs Card */}
            <Card
              style={{
                borderRadius: 6,
                maxWidth: 400,
                background: '#fafafa',
                border: '1px solid #e8e8e8'
              }}
              bodyStyle={{ padding: 10 }}
            >
              {/* Icon and Title Side by Side */}
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 20 }}>
                <div style={{
                  width: 48,
                  height: 48,
                  background: '#fff',
                  borderRadius: 8,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: 16
                }}>
                  <CodeOutlined style={{ fontSize: 24, color: '#1677ff' }} />
                </div>
                <h3 style={{ fontSize: 24, fontWeight: 600, margin: 0, color: '#000' }}>
                  Mock APIs
                </h3>
              </div>
              
              <p style={{ color: '#595959', marginBottom: 24, lineHeight: 1.6, fontSize: 15 }}>
                Create and manage mock APIs to simulate real-world scenarios, enabling seamless testing and integration without the need for live services.
              </p>
              
              <Button 
                type="link" 
                style={{ 
                  padding: 0, 
                  height: 'auto', 
                  fontWeight: 500,
                  fontSize: 15 
                }}
              >
                Create Mock API <ArrowRightOutlined />
              </Button>
            </Card>
          </div>
        </Content>
      </Layout>
    </Layout>
  );
}