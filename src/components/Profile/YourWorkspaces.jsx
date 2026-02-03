import React, { useState, useEffect } from 'react';
import { Button, Tag, message, Modal, List, Avatar, Space, Popconfirm, Spin, Empty, Descriptions } from 'antd';
import { 
  UserOutlined, 
  TeamOutlined,
  AppstoreOutlined,
  GlobalOutlined,
  CrownOutlined,
  SafetyOutlined,
  EditOutlined,
  EyeOutlined,
  DeleteOutlined,
  MailOutlined,
  CalendarOutlined,
  CloseOutlined
} from '@ant-design/icons';
import { useSpace } from '../context/SpaceContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const getSpaceBaseURL = () => {
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    return import.meta.env.VITE_AUTH_BASE_URL || 'http://localhost:8082/api/v1';
  }
  if (typeof process !== 'undefined' && process.env) {
    return process.env.REACT_APP_AUTH_BASE_URL || 'http://localhost:8082/api/v1';
  }
  return 'http://localhost:8082/api/v1';
};

const SPACE_BASE_URL = getSpaceBaseURL();

export default function YourWorkspaces() {
  const navigate = useNavigate();
  const { spaces, currentSpace, switchSpace, refreshSpaces, removeMember: removeSpaceMember } = useSpace();
  const [selectedWorkspace, setSelectedWorkspace] = useState(null);
  const [showMembersModal, setShowMembersModal] = useState(false);
  const [members, setMembers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(false);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('accessToken');
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
  };

  const handleWorkspaceClick = async (space, e) => {
    // If it's a shared workspace, show members modal
    if (space.type === 'SHARED') {
      e.stopPropagation();
      setSelectedWorkspace(space);
      setShowMembersModal(true);
      await fetchMembers(space.id);
    } else {
      // For personal workspace, just switch
      handleSwitchWorkspace(space);
    }
  };

  const fetchMembers = async (spaceId) => {
    setLoadingMembers(true);
    try {
      const response = await axios.get(
        `${SPACE_BASE_URL}/workspaces/${spaceId}/members`,
        { headers: getAuthHeaders() }
      );
      setMembers(response.data.members || []);
    } catch (error) {
      console.error('Error fetching members:', error);
      message.error('Failed to load members');
      setMembers([]);
    } finally {
      setLoadingMembers(false);
    }
  };

  const handleSwitchWorkspace = (space) => {
    switchSpace(space.id);
    message.success(`Switched to ${space.name}`);
  };

  const handleRemoveMember = async (memberId) => {
    try {
      // Use the removeMember function from SpaceContext
      await removeSpaceMember(selectedWorkspace.id, memberId);
      // Refresh the members list
      await fetchMembers(selectedWorkspace.id);
    } catch (error) {
      // Error already handled in SpaceContext
      console.error('Error in handleRemoveMember:', error);
    }
  };

  const handleCloseModal = () => {
    setShowMembersModal(false);
    setSelectedWorkspace(null);
    setMembers([]);
  };

  const getWorkspaceIcon = (type) => {
    switch(type) {
      case 'PERSONAL':
        return <UserOutlined style={{ fontSize: 14, color: '#1677ff' }} />;
      case 'TEAM':
        return <TeamOutlined style={{ fontSize: 14, color: '#52c41a' }} />;
      case 'SHARED':
      default:
        return <AppstoreOutlined style={{ fontSize: 14, color: '#722ed1' }} />;
    }
  };

  const getRoleColor = (role) => {
    if (role?.includes('Owner') || role === 'ADMIN') return 'green';
    if (role === 'EDITOR') return 'orange';
    if (role === 'VIEWER') return 'blue';
    return 'default';
  };

  const getRoleIcon = (role) => {
    if (role?.includes('Owner')) return <CrownOutlined style={{ color: '#1677ff' }} />;
    if (role === 'ADMIN') return <SafetyOutlined style={{ color: '#52c41a' }} />;
    if (role === 'EDITOR') return <EditOutlined style={{ color: '#fa8c16' }} />;
    return <EyeOutlined style={{ color: '#8c8c8c' }} />;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const canRemoveMember = (member) => {
    if (!selectedWorkspace) return false;
    // Can't remove owner
    if (member.role?.includes('Owner')) return false;
    // Only admins and owners can remove members
    return selectedWorkspace.role === 'ADMIN' || selectedWorkspace.role?.includes('Owner');
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, margin: 0, color: '#262626' }}>
          Your Workspaces
        </h2>
        <Button 
          size="small"
          type="primary"
          onClick={() => navigate('/workspaces')}
        >
          Manage All
        </Button>
      </div>

      {/* Current Workspace - Ultra Compact */}
      {currentSpace && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 6, fontWeight: 500 }}>Current Workspace</div>
          <div style={{ 
            padding: 10, 
            background: '#e6f4ff', 
            borderRadius: 4,
            border: '1px solid #91caff'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 28,
                height: 28,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'white',
                borderRadius: 4
              }}>
                {getWorkspaceIcon(currentSpace.type)}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 2 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#262626' }}>
                    {currentSpace.name}
                  </span>
                  <Tag color="blue" style={{ margin: 0, fontSize: 9, padding: '0 4px', lineHeight: '16px' }}>
                    ACTIVE
                  </Tag>
                </div>
                <div style={{ fontSize: 11, color: '#595959' }}>
                  {currentSpace.type} • {currentSpace.role}
                  {currentSpace.type === 'SHARED' && currentSpace.memberCount > 0 && 
                    ` • ${currentSpace.memberCount} ${currentSpace.memberCount === 1 ? 'member' : 'members'}`
                  }
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* All Workspaces - Ultra Compact */}
      <div>
        <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 6, fontWeight: 500 }}>
          All Workspaces ({spaces.length})
        </div>

        {spaces.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '20px', background: '#fafafa', borderRadius: 4 }}>
            <GlobalOutlined style={{ fontSize: 32, color: '#d9d9d9', marginBottom: 8 }} />
            <p style={{ fontSize: 12, color: '#8c8c8c', margin: '0 0 8px 0' }}>
              No workspaces yet
            </p>
            <Button 
              size="small"
              type="primary"
              onClick={() => navigate('/workspaces')}
            >
              Create Workspace
            </Button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {spaces.map((space) => (
              <div
                key={space.id}
                onClick={(e) => handleWorkspaceClick(space, e)}
                style={{
                  padding: 10,
                  background: currentSpace?.id === space.id ? '#f5f5f5' : 'white',
                  border: '1px solid #e8e8e8',
                  borderRadius: 4,
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#d9d9d9';
                  e.currentTarget.style.background = '#fafafa';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#e8e8e8';
                  e.currentTarget.style.background = currentSpace?.id === space.id ? '#f5f5f5' : 'white';
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{
                    width: 28,
                    height: 28,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: '#fafafa',
                    borderRadius: 4
                  }}>
                    {getWorkspaceIcon(space.type)}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 2 }}>
                      <span style={{ 
                        fontSize: 13, 
                        fontWeight: 500, 
                        color: '#262626',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {space.name}
                      </span>
                      <Tag 
                        color={getRoleColor(space.role)} 
                        style={{ margin: 0, fontSize: 9, padding: '0 4px', lineHeight: '16px' }}
                      >
                        {space.role}
                      </Tag>
                    </div>
                    <div style={{ fontSize: 11, color: '#8c8c8c' }}>
                      {space.type}
                      {space.companyName && ` • ${space.companyName}`}
                      {space.type === 'SHARED' && space.memberCount > 0 && 
                        ` • ${space.memberCount} ${space.memberCount === 1 ? 'member' : 'members'}`
                      }
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Members Modal */}
      <Modal
        title={
          <Space>
            <TeamOutlined style={{ fontSize: 18, color: '#1677ff' }} />
            <span style={{ fontSize: 16, fontWeight: 600 }}>
              {selectedWorkspace?.name} - Members
            </span>
          </Space>
        }
        open={showMembersModal}
        onCancel={handleCloseModal}
        footer={[
          <Button key="switch" type="primary" onClick={() => {
            handleSwitchWorkspace(selectedWorkspace);
            handleCloseModal();
          }}>
            Switch to Workspace
          </Button>,
          <Button key="close" onClick={handleCloseModal}>
            Close
          </Button>
        ]}
        width={700}
        closeIcon={<CloseOutlined />}
      >
        {/* Workspace Info */}
        {selectedWorkspace && (
          <>
            <Descriptions 
              size="small" 
              column={2} 
              bordered
              style={{ marginBottom: 16 }}
            >
              <Descriptions.Item label="Type">
                <Tag color={selectedWorkspace.type === 'PERSONAL' ? 'blue' : 'purple'}>
                  {selectedWorkspace.type}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Your Role">
                <Tag color={getRoleColor(selectedWorkspace.role)}>
                  {getRoleIcon(selectedWorkspace.role)}
                  <span style={{ marginLeft: 4 }}>{selectedWorkspace.role}</span>
                </Tag>
              </Descriptions.Item>
              {selectedWorkspace.companyName && (
                <Descriptions.Item label="Company" span={2}>
                  {selectedWorkspace.companyName}
                </Descriptions.Item>
              )}
              {selectedWorkspace.description && (
                <Descriptions.Item label="Description" span={2}>
                  {selectedWorkspace.description}
                </Descriptions.Item>
              )}
              <Descriptions.Item label="Total Members" span={2}>
                <Tag color="blue">{members.length}</Tag>
              </Descriptions.Item>
            </Descriptions>

            {/* Members List */}
            <div style={{ marginTop: 16 }}>
              <div style={{ 
                fontSize: 14, 
                fontWeight: 600, 
                marginBottom: 12,
                color: '#262626'
              }}>
                Workspace Members
              </div>

              {loadingMembers ? (
                <div style={{ textAlign: 'center', padding: '40px 0' }}>
                  <Spin size="large" />
                  <div style={{ marginTop: 16, color: '#8c8c8c' }}>Loading members...</div>
                </div>
              ) : members.length === 0 ? (
                <Empty 
                  description="No members found" 
                  style={{ padding: '20px 0' }}
                />
              ) : (
                <List
                  itemLayout="horizontal"
                  dataSource={members}
                  renderItem={(member) => (
                    <List.Item
                      actions={[
                        canRemoveMember(member) && (
                          <Popconfirm
                            title="Remove Member"
                            description="Are you sure you want to remove this member?"
                            onConfirm={() => handleRemoveMember(member.userId)}
                            okText="Yes"
                            cancelText="No"
                            okButtonProps={{ danger: true }}
                          >
                            <Button 
                              type="text" 
                              danger 
                              size="small"
                              icon={<DeleteOutlined />}
                            >
                              Remove
                            </Button>
                          </Popconfirm>
                        )
                      ].filter(Boolean)}
                      style={{
                        padding: '12px 16px',
                        background: '#fafafa',
                        marginBottom: 8,
                        borderRadius: 6,
                        border: '1px solid #f0f0f0'
                      }}
                    >
                      <List.Item.Meta
                        avatar={
                          <Avatar 
                            size={48}
                            style={{ 
                              backgroundColor: member.role?.includes('Owner') ? '#1677ff' : 
                                              member.role === 'ADMIN' ? '#52c41a' : 
                                              member.role === 'EDITOR' ? '#fa8c16' : '#8c8c8c'
                            }}
                            icon={<UserOutlined />}
                          >
                            {member.firstName?.charAt(0)}{member.lastName?.charAt(0)}
                          </Avatar>
                        }
                        title={
                          <Space>
                            <span style={{ fontSize: 14, fontWeight: 600 }}>
                              {member.firstName} {member.lastName}
                            </span>
                            <Tag 
                              color={getRoleColor(member.role)}
                              icon={getRoleIcon(member.role)}
                              style={{ fontSize: 11 }}
                            >
                              {member.role}
                            </Tag>
                          </Space>
                        }
                        description={
                          <Space direction="vertical" size={4}>
                            <Space size={8}>
                              <MailOutlined style={{ fontSize: 12, color: '#8c8c8c' }} />
                              <span style={{ fontSize: 12, color: '#595959' }}>
                                {member.email}
                              </span>
                            </Space>
                            {member.joinedAt && (
                              <Space size={8}>
                                <CalendarOutlined style={{ fontSize: 12, color: '#8c8c8c' }} />
                                <span style={{ fontSize: 12, color: '#595959' }}>
                                  Joined: {formatDate(member.joinedAt)}
                                </span>
                              </Space>
                            )}
                          </Space>
                        }
                      />
                    </List.Item>
                  )}
                />
              )}
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}