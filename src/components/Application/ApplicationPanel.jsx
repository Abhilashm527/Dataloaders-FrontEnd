import React, { useState } from 'react';
import { Button, Spin, Dropdown, Tooltip } from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  MoreOutlined,
  EditOutlined,
  DeleteOutlined,
  AppstoreOutlined,
  ReloadOutlined
} from '@ant-design/icons';

export default function ApplicationPanel({
  applications,
  selectedApplication,
  onSelect,
  onAdd,
  onEdit,
  onDelete,
  loading,
  canCreate,
  canEdit,
  canDelete,
  isCollapsed = false
}) {
  const [searchText, setSearchText] = useState('');

  const filteredApplications = applications.filter(app =>
    app.name.toLowerCase().includes(searchText.toLowerCase())
  );

  const getMenuItems = (app) => {
    const items = [];

    if (canEdit) {
      items.push({
        key: 'edit',
        label: 'Edit',
        icon: <EditOutlined style={{ fontSize: 12 }} />,
        onClick: () => onEdit(app),
      });
    }

    if (canDelete) {
      if (items.length > 0) {
        items.push({ type: 'divider' });
      }
      items.push({
        key: 'delete',
        label: 'Delete',
        icon: <DeleteOutlined style={{ fontSize: 12 }} />,
        danger: true,
        onClick: () => onDelete(app),
      });
    }

    return items;
  };

  if (isCollapsed) {
    return (
      <div style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        paddingTop: 60
      }}>
        {applications.slice(0, 5).map((app) => (
          <div
            key={app.id}
            onClick={() => onSelect(app)}
            style={{
              width: 32,
              height: 32,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 8,
              cursor: 'pointer',
              borderRadius: 4,
              background: selectedApplication?.id === app.id ? '#e6f7ff' : 'transparent',
              border: selectedApplication?.id === app.id ? '1px solid #1677ff' : '1px solid transparent',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              if (selectedApplication?.id !== app.id) {
                e.currentTarget.style.background = '#fafafa';
              }
            }}
            onMouseLeave={(e) => {
              if (selectedApplication?.id !== app.id) {
                e.currentTarget.style.background = 'transparent';
              }
            }}
            title={app.name}
          >
            <AppstoreOutlined style={{ fontSize: 16, color: selectedApplication?.id === app.id ? '#1677ff' : '#595959' }} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div style={{
      width: '100%',
      borderRight: 'none',
      background: '#fff',
      display: 'flex',
      flexDirection: 'column',
      height: '100%'
    }}>
      {/* Main Header */}
      <div style={{
        padding: '16px',
        borderBottom: '1px solid #f0f0f0',
        background: '#fafafa'
      }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: '#262626', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
          <AppstoreOutlined style={{ fontSize: 14 }} />
          Applications
        </div>
        <div style={{ fontSize: 10, color: '#8c8c8c', marginLeft: 22 }}>
          Manage your data pipelines
        </div>
      </div>

      {/* Section Header with Actions */}
      {applications.length > 0 && (
        <div style={{
          padding: '8px 16px',
          background: '#f5f5f5',
          borderBottom: '1px solid #e8e8e8',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#262626' }}>Available</span>
            <span style={{ fontSize: 11, color: '#8c8c8c' }}>({applications.length})</span>
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            <Tooltip title="Search">
              <Button
                type="text"
                icon={<SearchOutlined />}
                size="small"
                style={{
                  padding: '4px',
                  background: '#fff',
                  border: '1px solid #d9d9d9',
                  fontSize: 12
                }}
              />
            </Tooltip>
            <Tooltip title="Refresh">
              <Button
                type="text"
                icon={<ReloadOutlined />}
                size="small"
                style={{
                  padding: '4px',
                  background: '#fff',
                  border: '1px solid #d9d9d9',
                  fontSize: 12
                }}
              />
            </Tooltip>
            {canCreate && (
              <Tooltip title="Create Application">
                <Button
                  type="text"
                  icon={<PlusOutlined />}
                  size="small"
                  onClick={onAdd}
                  className="create-app-button"
                  style={{
                    padding: '4px',
                    background: '#fff',
                    border: '1px solid #d9d9d9',
                    fontSize: 12
                  }}
                  onMouseEnter={(e) => {
                    if (!e.currentTarget.classList.contains('active')) {
                      e.currentTarget.style.borderColor = '#1677ff';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!e.currentTarget.classList.contains('active')) {
                      e.currentTarget.style.borderColor = '#d9d9d9';
                    }
                  }}
                />
              </Tooltip>
            )}
          </div>
        </div>
      )}

      {/* Application List */}
      <div style={{ flex: 1, overflow: 'auto', padding: '8px 0' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 20 }}>
            <Spin size="small" />
          </div>
        ) : applications.length === 0 ? (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            paddingTop: '40%',
            paddingLeft: 16,
            paddingRight: 16,
            textAlign: 'center'
          }}>
            <AppstoreOutlined style={{ fontSize: 40, color: '#d9d9d9', marginBottom: 12 }} />
            <p style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 8 }}>
              No applications yet
            </p>
            {canCreate && (
              <Button
                type="link"
                size="small"
                icon={<PlusOutlined />}
                onClick={onAdd}
                style={{ fontSize: 12 }}
              >
                Create application
              </Button>
            )}
          </div>
        ) : (
          filteredApplications.map((app) => (
            <div
              key={app.id}
              className="app-list-item"
              style={{
                padding: '10px 12px',
                margin: '4px 8px',
                cursor: 'pointer',
                background: selectedApplication?.id === app.id ? '#e6f7ff' : 'transparent',
                borderLeft: selectedApplication?.id === app.id ? '3px solid #1890ff' : '3px solid transparent',
                borderRadius: '2px',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
              }}
              onClick={() => onSelect(app)}
              onMouseEnter={(e) => {
                if (selectedApplication?.id !== app.id) {
                  e.currentTarget.style.background = '#fafafa';
                }
              }}
              onMouseLeave={(e) => {
                if (selectedApplication?.id !== app.id) {
                  e.currentTarget.style.background = 'transparent';
                }
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
                <AppstoreOutlined style={{
                  fontSize: 16,
                  color: '#1890ff',
                  flexShrink: 0
                }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: '#262626',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    marginBottom: 2
                  }}>
                    {app.name}
                  </div>
                  {app.description && (
                    <div style={{
                      fontSize: 11,
                      color: '#8c8c8c',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>
                      {app.description}
                    </div>
                  )}
                </div>
              </div>
              {(canEdit || canDelete) && (
                <Dropdown
                  menu={{ items: getMenuItems(app) }}
                  trigger={['click']}
                  placement="bottomRight"
                >
                  <div
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      padding: '4px',
                      cursor: 'pointer',
                      opacity: selectedApplication?.id === app.id ? 1 : 0, // Visible if selected
                      transition: 'opacity 0.2s',
                      fontSize: 16,
                      color: '#8c8c8c'
                    }}
                    className="app-menu-trigger"
                  >
                    <MoreOutlined />
                  </div>
                </Dropdown>
              )}
            </div>
          ))
        )}
      </div>

      {/* Hover effect for menu trigger */}
      <style>{`
        .app-list-item:hover .app-menu-trigger {
          opacity: 1 !important;
        }
        .create-app-button.active {
          border-color: #1677ff !important;
          background: #fff !important;
        }
      `}</style>
    </div>
  );
}