import React from 'react';
import { Layout, Card, Button } from 'antd';
import { ArrowRightOutlined, CodeOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import AppHeader from './AppHeader';

const { Content } = Layout;

export default function MockNexusWelcome() {
  const navigate = useNavigate();

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sidebar />
      
      <Layout>
        <AppHeader />
        
        <Content style={{ padding: '24px 5px 5px 24px', background: '#fff' }}>
          <div style={{ maxWidth: 900 }}>
            <h1 style={{ fontSize: 28, fontWeight: 600, marginBottom: 8 }}>
              Welcome to mock Nexus!
            </h1>
            
            <p style={{ fontSize: 13, color: '#595959', marginBottom: 20, lineHeight: 1.6 }}>
              Empower Your API Integration: Redefine how you design and deploy mock APIs with an innovative platform that enables dynamic workflows, interactive decision-based logic, and fully customizable responses. Elevate your development process with tools that streamline complexity and bring your ideas to life effortlessly.
            </p>

            <Card
              style={{
                borderRadius: 6,
                maxWidth: 350,
                background: '#fafafa',
                border: '1px solid #e8e8e8'
              }}
              bodyStyle={{ padding: 16 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
                <div style={{
                  width: 36,
                  height: 36,
                  background: '#fff',
                  borderRadius: 6,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: 12
                }}>
                  <CodeOutlined style={{ fontSize: 18, color: '#1677ff' }} />
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 600, margin: 0, color: '#000' }}>
                  Mock APIs
                </h3>
              </div>
              
              <p style={{ color: '#595959', marginBottom: 16, lineHeight: 1.5, fontSize: 13 }}>
                Create and manage mock APIs to simulate real-world scenarios, enabling seamless testing and integration without the need for live services.
              </p>
              
              <Button 
                type="link" 
                size="small"
                onClick={() => navigate('/mockapi')}
                style={{ 
                  padding: 0, 
                  height: 'auto', 
                  fontWeight: 500,
                  fontSize: 13 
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