import React, { useState, useEffect } from 'react';
import { Layout, Modal, message, Input, Form, Button, Spin, Select } from 'antd';
import { 
  InboxOutlined, 
  PlusOutlined, 
  AppstoreOutlined,
  TeamOutlined,
  UserOutlined,
  EditOutlined,
  DeleteOutlined,
  CopyOutlined
} from '@ant-design/icons';
import Sidebar from '../Sidebar';
import AppHeader from '../AppHeader';
import { useSpace } from '../context/SpaceContext';

const { Content } = Layout;
const { TextArea } = Input;
const { Option } = Select;

export default function WorkspaceSettings() {
  const { spaces, currentSpace, loading: spaceLoading, createSpace, updateSpace, deleteSpace, refreshSpaces } = useSpace();
  const [selectedWorkspace, setSelectedWorkspace] = useState(null);
  const [isWorkspaceModalOpen, setIsWorkspaceModalOpen] = useState(false);
  const [editingWorkspace, setEditingWorkspace] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const [workspaceName, setWorkspaceName] = useState('');
  const [workspaceDescription, setWorkspaceDescription] = useState('');
  const [workspaceType, setWorkspaceType] = useState('SHARED');
  const [workspaceCompany, setWorkspaceCompany] = useState('');

  // Select first workspace when spaces load
  useEffect(() => {
    if (spaces.length > 0 && !selectedWorkspace) {
      setSelectedWorkspace(spaces[0]);
    }
  }, [spaces]);

  const handleSelectWorkspace = (workspace) => {
    setSelectedWorkspace(workspace);
  };

  const handleAddWorkspace = () => {
    setEditingWorkspace(null);
    setWorkspaceName('');
    setWorkspaceDescription('');
    setWorkspaceType('SHARED');
    setWorkspaceCompany('');
    setIsWorkspaceModalOpen(true);
  };

  const handleEditWorkspace = (workspace) => {
    setEditingWorkspace(workspace);
    setWorkspaceName(workspace.name);
    setWorkspaceDescription(workspace.description || '');
    setWorkspaceType(workspace.type || 'SHARED');
    setWorkspaceCompany(workspace.companyName || '');
    setIsWorkspaceModalOpen(true);
  };

  const handleDeleteWorkspace = (workspace) => {
    Modal.confirm({
      title: 'Delete Workspace',
      content: `Are you sure you want to delete "${workspace.name}"? This action cannot be undone.`,
      okText: 'Delete',
      okType: 'danger',
      onOk: async () => {
        try {
          setLoading(true);
          await deleteSpace(workspace.id);
          
          if (selectedWorkspace?.id === workspace.id) {
            setSelectedWorkspace(null);
          }
          
          await refreshSpaces();
        } catch (error) {
          console.error('Error deleting workspace:', error);
        } finally {
          setLoading(false);
        }
      }
    });
  };

  const handleDuplicateWorkspace = async (workspace) => {
    try {
      setLoading(true);
      const duplicateName = `${workspace.name} (Copy)`;
      
      await createSpace({
        name: duplicateName,
        description: workspace.description || '',
        type: workspace.type,
        companyName: workspace.companyName || ''
      });
      
      await refreshSpaces();
    } catch (error) {
      console.error('Error duplicating workspace:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveWorkspace = async () => {
    if (!workspaceName) {
      message.error('Please fill in workspace name');
      return;
    }

    try {
      setLoading(true);
      
      const workspaceData = {
        name: workspaceName,
        description: workspaceDescription,
        type: workspaceType,
        companyName: workspaceCompany
      };

      if (editingWorkspace) {
        await updateSpace(editingWorkspace.id, workspaceData);
        setSelectedWorkspace({ ...editingWorkspace, ...workspaceData });
      } else {
        await createSpace(workspaceData);
      }
      
      await refreshSpaces();
      setIsWorkspaceModalOpen(false);
    } catch (error) {
      console.error('Error saving workspace:', error);
    } finally {
      setLoading(false);
    }
  };

  const getWorkspaceIcon = (type) => {
    switch(type) {
      case 'PERSONAL':
        return <UserOutlined style={{ fontSize: 20, color: '#1677ff' }} />;
      case 'TEAM':
        return <TeamOutlined style={{ fontSize: 20, color: '#52c41a' }} />;
      case 'SHARED':
      default:
        return <AppstoreOutlined style={{ fontSize: 20, color: '#722ed1' }} />;
    }
  };

  const getRoleColor = (role) => {
    if (role === 'OWNER' || role === 'ADMIN') return 'green';
    if (role === 'EDITOR') return 'orange';
    return 'blue';
  };

  const canEdit = selectedWorkspace?.role === 'OWNER' || selectedWorkspace?.role === 'ADMIN';
  const canDelete = selectedWorkspace?.role === 'OWNER';

  // Loading state
  if (spaceLoading) {
    return (
      <Layout style={{ minHeight: '100vh' }}>
        <Sidebar />
        <Layout>
          <AppHeader />
          <Content style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            height: 'calc(100vh - 64px)', 
            background: '#fafafa' 
          }}>
            <Spin size="large" tip="Loading workspaces..." />
          </Content>
        </Layout>
      </Layout>
    );
  }

  // No workspaces state
  if (!spaceLoading && spaces.length === 0) {
    return (
      <Layout style={{ minHeight: '100vh' }}>
        <Sidebar />
        <Layout>
          <AppHeader />
          <Content style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            height: 'calc(100vh - 64px)', 
            background: '#fafafa',
            padding: 40 
          }}>
            <div style={{ textAlign: 'center', maxWidth: 600 }}>
              <InboxOutlined style={{ fontSize: 80, color: '#d9d9d9', marginBottom: 24 }} />
              <h2 style={{ fontSize: 24, color: '#262626', marginBottom: 12, fontWeight: 600 }}>
                No Workspaces Yet
              </h2>
              <p style={{ fontSize: 15, color: '#8c8c8c', marginBottom: 32, lineHeight: 1.6 }}>
                Workspaces help you organize your environments and collaborate with your team. 
                Create your first workspace to get started.
              </p>
              <Button 
                type="primary" 
                size="large" 
                icon={<PlusOutlined />}
                onClick={handleAddWorkspace}
              >
                Create First Workspace
              </Button>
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
          {/* Left Panel - Workspace List */}
          <div style={{ 
            width: 350, 
            borderRight: '1px solid #f0f0f0', 
            display: 'flex', 
            flexDirection: 'column',
            background: '#fafafa',
            overflow: 'hidden'
          }}>
            <div style={{ 
              padding: '12px 16px', 
              borderBottom: '1px solid #f0f0f0',
              background: '#fff'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: 16, margin: 0, fontWeight: 600 }}>Workspaces</h2>
                <Button 
                  type="primary" 
                  size="small" 
                  icon={<PlusOutlined />}
                  onClick={handleAddWorkspace}
                  style={{ fontSize: 11 }}
                >
                  New
                </Button>
              </div>
            </div>

            <div style={{ flex: 1, overflow: 'auto', padding: 12 }}>
              {spaces.map((workspace) => (
                <div
                  key={workspace.id}
                  onClick={() => handleSelectWorkspace(workspace)}
                  style={{
                    padding: 12,
                    marginBottom: 8,
                    background: selectedWorkspace?.id === workspace.id ? '#e6f4ff' : '#fff',
                    border: selectedWorkspace?.id === workspace.id ? '2px solid #1677ff' : '1px solid #f0f0f0',
                    borderRadius: 8,
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    if (selectedWorkspace?.id !== workspace.id) {
                      e.currentTarget.style.borderColor = '#d9d9d9';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedWorkspace?.id !== workspace.id) {
                      e.currentTarget.style.borderColor = '#f0f0f0';
                    }
                  }}
                >
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <div style={{
                      width: 40,
                      height: 40,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: '#f5f5f5',
                      borderRadius: 6
                    }}>
                      {getWorkspaceIcon(workspace.type)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center',
                        marginBottom: 4
                      }}>
                        <h4 style={{ 
                          fontSize: 13, 
                          fontWeight: 600, 
                          margin: 0,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          maxWidth: 180
                        }}>
                          {workspace.name}
                        </h4>
                        <span style={{
                          fontSize: 10,
                          padding: '2px 8px',
                          borderRadius: 4,
                          background: getRoleColor(workspace.role) === 'green' ? '#f6ffed' : '#e6f4ff',
                          color: getRoleColor(workspace.role) === 'green' ? '#52c41a' : '#1677ff',
                          border: `1px solid ${getRoleColor(workspace.role) === 'green' ? '#b7eb8f' : '#91caff'}`,
                          fontWeight: 600
                        }}>
                          {workspace.role}
                        </span>
                      </div>
                      {workspace.description && (
                        <p style={{ 
                          fontSize: 11, 
                          color: '#8c8c8c', 
                          margin: '0 0 4px 0',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}>
                          {workspace.description}
                        </p>
                      )}
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        {workspace.companyName && (
                          <span style={{ 
                            fontSize: 10, 
                            padding: '2px 6px', 
                            background: '#fafafa', 
                            borderRadius: 3,
                            color: '#8c8c8c'
                          }}>
                            {workspace.companyName}
                          </span>
                        )}
                        <span style={{ 
                          fontSize: 10, 
                          padding: '2px 6px', 
                          background: '#fafafa', 
                          borderRadius: 3,
                          color: '#8c8c8c'
                        }}>
                          {workspace.type}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Panel - Workspace Details */}
          {selectedWorkspace ? (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#fff' }}>
              <div style={{ 
                padding: '12px 16px', 
                borderBottom: '1px solid #f0f0f0',
                background: '#fafafa'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <h1 style={{ fontSize: 16, margin: 0, fontWeight: 600 }}>{selectedWorkspace.name}</h1>
                    <p style={{ margin: 0, color: '#595959', fontSize: 11 }}>
                      {selectedWorkspace.description || 'No description'}
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: 8 }}>
                    <Button 
                      size="small" 
                      icon={<CopyOutlined />} 
                      onClick={() => handleDuplicateWorkspace(selectedWorkspace)}
                      style={{ fontSize: 12 }}
                    >
                      Duplicate
                    </Button>
                    <Button 
                      size="small" 
                      icon={<EditOutlined />} 
                      onClick={() => handleEditWorkspace(selectedWorkspace)}
                      disabled={!canEdit}
                      style={{ fontSize: 12 }}
                    >
                      Edit
                    </Button>
                    <Button 
                      size="small" 
                      danger 
                      icon={<DeleteOutlined />} 
                      onClick={() => handleDeleteWorkspace(selectedWorkspace)}
                      disabled={!canDelete}
                      style={{ fontSize: 11 }}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </div>

              <div style={{ flex: 1, overflow: 'auto', padding: 24 }}>
                <div style={{ maxWidth: 600 }}>
                  <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>
                    Workspace Information
                  </h3>
                  
                  <div style={{ background: '#fafafa', padding: 16, borderRadius: 6 }}>
                    <div style={{ marginBottom: 16 }}>
                      <label style={{ 
                        fontSize: 12, 
                        color: '#8c8c8c', 
                        display: 'block', 
                        marginBottom: 4,
                        fontWeight: 500
                      }}>
                        Name
                      </label>
                      <div style={{ fontSize: 14, fontWeight: 500, color: '#262626' }}>
                        {selectedWorkspace.name}
                      </div>
                    </div>

                    <div style={{ marginBottom: 16 }}>
                      <label style={{ 
                        fontSize: 12, 
                        color: '#8c8c8c', 
                        display: 'block', 
                        marginBottom: 4,
                        fontWeight: 500
                      }}>
                        Description
                      </label>
                      <div style={{ fontSize: 13, color: '#595959' }}>
                        {selectedWorkspace.description || '-'}
                      </div>
                    </div>

                    <div style={{ marginBottom: 16 }}>
                      <label style={{ 
                        fontSize: 12, 
                        color: '#8c8c8c', 
                        display: 'block', 
                        marginBottom: 4,
                        fontWeight: 500
                      }}>
                        Type
                      </label>
                      <div style={{ fontSize: 13, color: '#595959' }}>
                        {selectedWorkspace.type}
                      </div>
                    </div>

                    <div style={{ marginBottom: 16 }}>
                      <label style={{ 
                        fontSize: 12, 
                        color: '#8c8c8c', 
                        display: 'block', 
                        marginBottom: 4,
                        fontWeight: 500
                      }}>
                        Company Name
                      </label>
                      <div style={{ fontSize: 13, color: '#595959' }}>
                        {selectedWorkspace.companyName || '-'}
                      </div>
                    </div>

                    <div>
                      <label style={{ 
                        fontSize: 12, 
                        color: '#8c8c8c', 
                        display: 'block', 
                        marginBottom: 4,
                        fontWeight: 500
                      }}>
                        Your Role
                      </label>
                      <div style={{ 
                        fontSize: 13, 
                        fontWeight: 600,
                        color: getRoleColor(selectedWorkspace.role) === 'green' ? '#52c41a' : '#1677ff'
                      }}>
                        {selectedWorkspace.role}
                      </div>
                    </div>
                  </div>

                  {!canEdit && (
                    <div style={{ 
                      marginTop: 16, 
                      padding: 12, 
                      background: '#e6f4ff', 
                      borderRadius: 6,
                      border: '1px solid #91caff'
                    }}>
                      <p style={{ fontSize: 12, margin: 0, color: '#0958d9' }}>
                        ℹ️ You have {selectedWorkspace.role?.toLowerCase()} access to this workspace. 
                        Only admins and owners can edit workspace details.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div style={{ 
              flex: 1, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              flexDirection: 'column',
              background: '#fff'
            }}>
              <AppstoreOutlined style={{ fontSize: 48, color: '#d9d9d9', marginBottom: 12 }} />
              <h3 style={{ color: '#8c8c8c', fontSize: 14, marginBottom: 4 }}>
                Select a workspace to get started
              </h3>
              <p style={{ color: '#bfbfbf', fontSize: 12 }}>
                Choose a workspace from the sidebar
              </p>
            </div>
          )}
        </Content>
      </Layout>

      {/* Create/Edit Workspace Modal */}
      <Modal
        title={editingWorkspace ? 'Edit Workspace' : 'New Workspace'}
        open={isWorkspaceModalOpen}
        onOk={handleSaveWorkspace}
        onCancel={() => setIsWorkspaceModalOpen(false)}
        confirmLoading={loading}
        width={480}
        okText={editingWorkspace ? 'Update' : 'Create'}
      >
        <div style={{ marginTop: 16 }}>
          <Form layout="vertical">
            <Form.Item label="Workspace Name" required>
              <Input 
                placeholder="e.g., Development Team, Production"
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
                size="large"
              />
            </Form.Item>
            
            <Form.Item label="Description">
              <TextArea 
                placeholder="Optional description"
                value={workspaceDescription}
                onChange={(e) => setWorkspaceDescription(e.target.value)}
                rows={3}
              />
            </Form.Item>

            <Form.Item label="Workspace Type" required>
              <Select 
                value={workspaceType}
                onChange={(value) => setWorkspaceType(value)}
                size="large"
              >
                <Option value="SHARED">Shared</Option>
                <Option value="PERSONAL">Personal</Option>
                <Option value="TEAM">Team</Option>
              </Select>
            </Form.Item>

            <Form.Item label="Company Name">
              <Input 
                placeholder="Optional company name"
                value={workspaceCompany}
                onChange={(e) => setWorkspaceCompany(e.target.value)}
              />
            </Form.Item>
          </Form>
        </div>
      </Modal>
    </Layout>
  );
}