import React from 'react';
import { Layout, Typography } from 'antd';
import { TableOutlined } from '@ant-design/icons';
import Sidebar from '../Sidebar';
import AppHeader from '../AppHeader';
import DataTableManager from './DataTableManager';

const { Content } = Layout;
const { Title } = Typography;

const DataTablePage = () => {
    return (
        <Layout style={{ minHeight: '100vh' }}>
            <Sidebar />
            <Layout>
                <AppHeader />
                <Content style={{ background: '#fff', minHeight: 'calc(100vh - 50px)' }}>
                    <div style={{
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column'
                    }}>
                        {/* Header */}
                        <div style={{
                            padding: '16px 24px',
                            borderBottom: '1px solid #f0f0f0',
                            background: '#fafafa'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <TableOutlined style={{ fontSize: '24px', color: '#1677ff' }} />
                                <div>
                                    <Title level={4} style={{ margin: 0 }}>
                                        Data Tables
                                    </Title>
                                    <p style={{ margin: 0, fontSize: '12px', color: '#8c8c8c' }}>
                                        Create, manage, and import data into configurable tables
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Content */}
                        <div style={{ flex: 1, overflow: 'hidden' }}>
                            <DataTableManager />
                        </div>
                    </div>
                </Content>
            </Layout>
        </Layout>
    );
};

export default DataTablePage;
