import React from 'react';
import { Card, Tag, Dropdown, Space, Tooltip } from 'antd';
import { 
  DatabaseOutlined,
  ApiOutlined,
  ShareAltOutlined,
  MoreOutlined,
  EditOutlined,
  DeleteOutlined,
  PlayCircleOutlined,
  ClockCircleOutlined,
  UserOutlined
} from '@ant-design/icons';

export default function ComponentCard({ 
  component, 
  isSelected, 
  onSelect, 
  onEdit, 
  onDelete, 
  onRun,
  componentType 
}) {
  const getComponentIcon = () => {
    const iconMap = {
      'resources': <DatabaseOutlined style={{ fontSize: 20, color: '#1677ff' }} />,
      'dataflows': <ApiOutlined style={{ fontSize: 20, color: '#52c41a' }} />,
      'mappings': <ShareAltOutlined style={{ fontSize: 20, color: '#722ed1' }} />,
      'api_endpoint': <ApiOutlined style={{ fontSize: 20, color: '#ff7a45' }} />,
    };
    
    return iconMap[componentType] || <DatabaseOutlined style={{ fontSize: 20, color: '#8c8c8c' }} />;
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'active':
      case 'running':
        return 'green';
      case 'draft':
        return 'default';
      case 'inactive':
      case 'stopped':
        return 'orange';
      case 'error':
        return 'red';
      default:
        return 'default';
    }
  };

  // Get dynamic tags from component properties
  const getDynamicTags = () => {
    const tags = [];
    
    // Add status tag
    if (component.status) {
      tags.push({
        key: 'status',
        label: component.status.toUpperCase(),
        color: getStatusColor(component.status)
      });
    }
    
    // Add version tag if exists
    if (component.version) {
      tags.push({
        key: 'version',
        label: `v${component.version}`,
        color: 'blue'
      });
    }
    
    // Add environment tag if exists
    if (component.environment) {
      tags.push({
        key: 'env',
        label: component.environment,
        color: 'purple'
      });
    }
    
    // Add custom tags from component.tags array if exists
    if (component.tags && Array.isArray(component.tags)) {
      component.tags.forEach((tag, index) => {
        tags.push({
          key: `custom-${index}`,
          label: tag.label || tag,
          color: tag.color || 'default'
        });
      });
    }
    
    return tags;
  };

  const menuItems = [
    {
      key: 'edit',
      label: 'Edit',
      icon: <EditOutlined style={{ fontSize: 12 }} />,
      onClick: () => onEdit && onEdit(component),
    },
    {
      key: 'run',
      label: component.status === 'running' ? 'Stop' : 'Run',
      icon: <PlayCircleOutlined style={{ fontSize: 12 }} />,
      onClick: () => onRun && onRun(component),
    },
    {
      type: 'divider',
    },
    {
      key: 'delete',
      label: 'Delete',
      icon: <DeleteOutlined style={{ fontSize: 12 }} />,
      danger: true,
      onClick: () => onDelete && onDelete(component),
    },
  ];

  const dynamicTags = getDynamicTags();

  return (
    <Card
      hoverable
      style={{
        marginBottom: 12,
        border: isSelected ? '2px solid #1677ff' : '1px solid #f0f0f0',
        borderRadius: 8,
        boxShadow: isSelected ? '0 2px 8px rgba(22, 119, 255, 0.15)' : 'none',
        transition: 'all 0.3s',
        cursor: 'pointer'
      }}
      bodyStyle={{ padding: 16 }}
      onClick={() => onSelect(component)}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
        {/* Icon */}
        <div style={{ 
          padding: 10, 
          background: '#f5f5f5', 
          borderRadius: 8,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          {getComponentIcon()}
        </div>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h4 style={{ 
                margin: 0, 
                fontSize: 14, 
                fontWeight: 600,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}>
                {component.name}
              </h4>
            </div>
            <Dropdown 
              menu={{ items: menuItems }} 
              trigger={['click']}
              placement="bottomRight"
            >
              <div 
                onClick={(e) => e.stopPropagation()}
                style={{ 
                  padding: '2px 6px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  borderRadius: 4,
                  transition: 'background 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#f0f0f0'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
              >
                <MoreOutlined style={{ fontSize: 16, color: '#8c8c8c' }} />
              </div>
            </Dropdown>
          </div>

          {/* Type/Description */}
          <p style={{ 
            margin: 0, 
            fontSize: 12, 
            color: '#8c8c8c',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            marginBottom: 8
          }}>
            {component.type || component.description || 'No description'}
          </p>

          {/* Dynamic Tags */}
          {dynamicTags.length > 0 && (
            <div style={{ 
              display: 'flex', 
              flexWrap: 'wrap', 
              gap: 4,
              marginBottom: 8
            }}>
              {dynamicTags.map((tag) => (
                <Tag 
                  key={tag.key}
                  color={tag.color} 
                  style={{ 
                    fontSize: 10, 
                    margin: 0, 
                    padding: '0 6px',
                    lineHeight: '18px'
                  }}
                >
                  {tag.label}
                </Tag>
              ))}
            </div>
          )}

          {/* Footer with metadata */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 12,
            fontSize: 11,
            color: '#bfbfbf'
          }}>
            <Space size={4}>
              <ClockCircleOutlined style={{ fontSize: 10 }} />
              <span>
                {component.updatedAt 
                  ? new Date(component.updatedAt).toLocaleDateString()
                  : 'N/A'
                }
              </span>
            </Space>
            {component.createdBy && (
              <Space size={4}>
                <UserOutlined style={{ fontSize: 10 }} />
                <span>{component.createdBy}</span>
              </Space>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}