import React, { useState, useEffect, useRef } from 'react';
import { Button, Table, message, Tag, Space, Card, Empty, Select, Tooltip, Input } from 'antd';
import { 
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  CopyOutlined,
  DatabaseOutlined,
  EyeOutlined,
  EyeInvisibleOutlined,
  LockOutlined,
  FileTextOutlined,
  GlobalOutlined,
  CloudDownloadOutlined,
  CheckCircleOutlined
} from '@ant-design/icons';

const { Option } = Select;

// Environment Details Component (Right Content)
export default function EnvironmentDetails({ 
  environment, 
  variables, 
  onEdit, 
  onDelete, 
  onAddVariable, 
  onEditVariable, 
  onDeleteVariable, 
  onCopyVariable, 
  onOpenImportManager,
  loading 
}) {
  const [editingKey, setEditingKey] = useState('');
  const [editForm, setEditForm] = useState({ key: '', value: '', type: '', description: '' });
  const [visiblePasswords, setVisiblePasswords] = useState({});
  const [editingPasswordVisible, setEditingPasswordVisible] = useState(false);
  const editFormRef = useRef(editForm);

  // Keep ref in sync with state
  useEffect(() => {
    editFormRef.current = editForm;
  }, [editForm]);

  // Only initialize editing for new rows once
  useEffect(() => {
    const newRow = variables.find(v => v.isNew);
    if (newRow && !editingKey) {
      setEditForm({ key: '', value: '', type: '', description: '' });
      setEditingKey(newRow.id);
      setEditingPasswordVisible(false);
    }
  }, [variables.length]);

  if (!environment) {
    return (
      <div style={{ 
        flex: 1, 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        flexDirection: 'column',
        background: '#fff'
      }}>
        <DatabaseOutlined style={{ fontSize: 48, color: '#d9d9d9', marginBottom: 12 }} />
        <h3 style={{ color: '#8c8c8c', fontSize: 14, marginBottom: 4 }}>Select an environment to get started</h3>
        <p style={{ color: '#bfbfbf', fontSize: 12 }}>
          Choose an environment from the sidebar or create a new one
        </p>
      </div>
    );
  }

  const isEditing = (record) => record.id === editingKey;

  const edit = (record) => {
    setEditForm({ key: record.key, value: record.value, type: record.type, description: record.description || '' });
    setEditingKey(record.id);
    setEditingPasswordVisible(false);
  };

  const cancel = () => {
    const record = variables.find(v => v.id === editingKey);
    if (record && record.isNew) {
      onDeleteVariable(editingKey, true);
    }
    setEditingKey('');
    setEditingPasswordVisible(false);
  };

  // const save = (id) => {
  //   const currentForm = editFormRef.current;
    
  //   if (!currentForm.type || !currentForm.key || !currentForm.value) {
  //     message.error('Please fill in Type, Key, and Value fields');
  //     return;
  //   }
  //   if (currentForm.type === 'number' && isNaN(currentForm.value)) {
  //     message.error('Please enter a valid number');
  //     return;
  //   }

  //   if (currentForm.type === 'boolean' && !['true', 'false'].includes(String(currentForm.value).toLowerCase())) {
  //     message.error('Please select true or false for boolean type');
  //     return;
  //   }
    
  //   if (currentForm.type === 'hostport' && !currentForm.value.match(/^[a-zA-Z0-9.-]+:\d+$/)) {
  //     message.error('Please enter a valid host:port format (e.g., localhost:8080)');
  //     return;
  //   }
    
  //   const variable = { id, ...currentForm };
  //   onEditVariable(variable);
  //   setEditingKey('');
  //   setEditingPasswordVisible(false);
  // };

  const save = (id) => {
  const currentForm = editFormRef.current;
  
  if (!currentForm.type || !currentForm.key || !currentForm.value) {
    message.error('Please fill in Type, Key, and Value fields');
    return;
  }
  if (currentForm.type === 'number' && isNaN(currentForm.value)) {
    message.error('Please enter a valid number');
    return;
  }

  if (currentForm.type === 'boolean' && !['true', 'false'].includes(String(currentForm.value).toLowerCase())) {
    message.error('Please select true or false for boolean type');
    return;
  }
  
  if (currentForm.type === 'hostport' && !currentForm.value.match(/^[a-zA-Z0-9.-]+:\d+$/)) {
    message.error('Please enter a valid host:port format (e.g., localhost:8080)');
    return;
  }
  
  // Find the original variable to check if it's new
  const originalVariable = variables.find(v => v.id === id);
  const variable = { 
    id, 
    ...currentForm,
    isNew: originalVariable?.isNew || false  // ✅ Preserve the isNew flag
  };
  
  console.log('Saving variable:', variable);  // 🔍 Debug log
  
  onEditVariable(variable);
  setEditingKey('');
  setEditingPasswordVisible(false);
};
  const handleClickOutside = (e) => {
    if (editingKey && !e.target.closest('tr') && !e.target.closest('.ant-select-dropdown')) {
      const record = variables.find(v => v.id === editingKey);
      const currentForm = editFormRef.current;
      
      if (record && record.isNew) {
        // If all required fields are filled, auto-save
        if (currentForm.type && currentForm.key && currentForm.value) {
          if (currentForm.type === 'hostport' && !currentForm.value.match(/^[a-zA-Z0-9.-]+:\d+$/)) {
            message.error('Please enter a valid host:port format (e.g., localhost:8080)');
            return;
          }
          save(editingKey);
        } else {
          // If fields are empty, auto-delete
          onDeleteVariable(editingKey, true);
          setEditingKey('');
        }
      } else if (currentForm.type && currentForm.key && currentForm.value) {
        // For existing variables, auto-save if fields are valid
        save(editingKey);
      }
    }
  };

  const togglePasswordVisibility = (id) => {
    setVisiblePasswords(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const getTypeIcon = (type) => {
    switch(type) {
      case 'password':
        return <LockOutlined style={{ fontSize: 10, color: '#ff4d4f' }} />;
      case 'hostport':
        return <GlobalOutlined style={{ fontSize: 10, color: '#1677ff' }} />;
      case 'number':
        return <span style={{ fontSize: 10, color: '#faad14', fontWeight: 600, fontFamily: 'Monaco, monospace' }}>123</span>;
      case 'boolean':
        return <CheckCircleOutlined style={{ fontSize: 10, color: '#722ed1' }} />;
      case 'text':
      default:
        return <FileTextOutlined style={{ fontSize: 10, color: '#52c41a' }} />;
    }
  };

  const getTypeColor = (type) => {
    switch(type) {
      case 'password':
        return 'red';
      case 'hostport':
        return 'blue';
      case 'number':
        return 'orange';
      case 'boolean':
        return 'purple';
      case 'text':
      default:
        return 'green';
    }
  };

  const renderValue = (text, record) => {
    const isPassword = record.type === 'password';
    const isVisible = visiblePasswords[record.id];
    
    if (isPassword && !isVisible) {
      return (
        <Space size="small">
          <code style={{ 
            background: '#f5f5f5', 
            padding: '2px 6px', 
            borderRadius: 3, 
            fontSize: 11,
            fontFamily: 'Monaco, monospace',
            letterSpacing: 2
          }}>
            {'•'.repeat(Math.min(String(text).length, 12))}
          </code>
          <Button 
            type="text" 
            size="small" 
            icon={<EyeOutlined />}
            onClick={() => togglePasswordVisibility(record.id)}
            style={{ padding: '0 4px' }}
          />
        </Space>
      );
    }

    if (isPassword && isVisible) {
      return (
        <Space size="small">
          <code style={{ 
            background: '#f5f5f5', 
            padding: '2px 6px', 
            borderRadius: 3, 
            fontSize: 11,
            fontFamily: 'Monaco, monospace'
          }}>
            {text}
          </code>
          <Button 
            type="text" 
            size="small" 
            icon={<EyeInvisibleOutlined />}
            onClick={() => togglePasswordVisibility(record.id)}
            style={{ padding: '0 4px' }}
          />
        </Space>
      );
    }

    if (record.type === 'hostport') {
      return (
        <code style={{ 
          background: '#f5f5f5', 
          padding: '2px 6px', 
          borderRadius: 3, 
          fontSize: 11,
          fontFamily: 'Monaco, monospace'
        }}>
          {`{${text}}`}
        </code>
      );
    }

    return (
      <code style={{ 
        background: '#f5f5f5', 
        padding: '2px 6px', 
        borderRadius: 3, 
        fontSize: 11,
        fontFamily: 'Monaco, monospace'
      }}>
        {text}
      </code>
    );
  };

  const columns = [
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      width: '12%',
      render: (text, record) => {
        if (isEditing(record)) {
          return (
            <Select
              size="small"
              value={editForm.type}
              onChange={(value) => {
                const newForm = { ...editForm, type: value };
                setEditForm(newForm);
                editFormRef.current = newForm;
                setEditingPasswordVisible(false);
              }}
              style={{ width: '100%', fontSize: 11 }}
              placeholder="Select type"
            >
              <Option value="text">Text</Option>
              <Option value="password">Password</Option>
              <Option value="hostport">Host</Option>
              <Option value="number">Number</Option>
              <Option value="boolean">Boolean</Option>
            </Select>
          );
        }
        return (
          <Tag color={getTypeColor(text)} style={{ fontSize: 10, margin: 0 }}>
            {text === 'hostport' ? 'Host' : text}
          </Tag>
        );
      }
    },
    {
      title: 'Key',
      dataIndex: 'key',
      key: 'key',
      width: '20%',
      onCell: (record) => ({
        onDoubleClick: () => {
          if (!isEditing(record)) {
            edit(record);
          }
        }
      }),
      render: (text, record) => {
        if (isEditing(record)) {
          return (
            <Input
              size="small"
              value={editForm.key}
              onChange={(e) => {
                const newForm = { ...editForm, key: e.target.value };
                setEditForm(newForm);
                editFormRef.current = newForm;
              }}
              style={{ fontFamily: 'Monaco, monospace', fontSize: 11 }}
              disabled={!editForm.type}
              placeholder="Enter key"
            />
          );
        }
        return (
          <Space size={4}>
            {getTypeIcon(record.type)}
            <code style={{ 
              background: '#f5f5f5', 
              padding: '2px 6px', 
              borderRadius: 3, 
              fontSize: 11,
              fontFamily: 'Monaco, monospace'
            }}>
              {text}
            </code>
          </Space>
        );
      }
    },
    {
      title: 'Value',
      dataIndex: 'value',
      key: 'value',
      width: '25%',
      onCell: (record) => ({
        onDoubleClick: () => {
          if (!isEditing(record)) {
            edit(record);
          }
        }
      }),
      render: (text, record) => {
        if (isEditing(record)) {
          const isPasswordType = editForm.type === 'password';
          const isHostPortType = editForm.type === 'hostport';
          
          if (isHostPortType) {
            return (
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ 
                  fontFamily: 'Monaco, monospace', 
                  fontSize: 12,
                  color: '#8c8c8c'
                }}>{'{'}</span>
                <Input
                  size="small"
                  value={editForm.value}
                  onChange={(e) => {
                    const newForm = { ...editForm, value: e.target.value };
                    setEditForm(newForm);
                    editFormRef.current = newForm;
                  }}
                  style={{ 
                    fontFamily: 'Monaco, monospace', 
                    fontSize: 11,
                    flex: 1
                  }}
                  placeholder="localhost:8080"
                  disabled={!editForm.type}
                />
                <span style={{ 
                  fontFamily: 'Monaco, monospace', 
                  fontSize: 12,
                  color: '#8c8c8c'
                }}>{'}'}</span>
              </div>
            );
          }
          if (editForm.type === 'number') {
            return (
              <Input
                size="small"
                type="number"
                value={editForm.value}
                onChange={(e) => {
                  const newForm = { ...editForm, value: e.target.value };
                  setEditForm(newForm);
                  editFormRef.current = newForm;
                }}
                style={{ fontFamily: 'Monaco, monospace', fontSize: 11 }}
                placeholder="Enter number"
                disabled={!editForm.type}
              />
            );
          }

          if (editForm.type === 'boolean') {
            return (
              <Select
                size="small"
                value={editForm.value}
                onChange={(val) => {
                  const newForm = { ...editForm, value: val };
                  setEditForm(newForm);
                  editFormRef.current = newForm;
                }}
                style={{ width: '100%' }}
                placeholder="Select true/false"
                disabled={!editForm.type}
              >
                <Option value="true">true</Option>
                <Option value="false">false</Option>
              </Select>
            );
          }

          return (
            <Input
              size="small"
              type={isPasswordType && !editingPasswordVisible ? 'password' : 'text'}
              value={editForm.value}
              onChange={(e) => {
                const newForm = { ...editForm, value: e.target.value };
                setEditForm(newForm);
                editFormRef.current = newForm;
              }}
              style={{ 
                fontFamily: 'Monaco, monospace', 
                fontSize: 11
              }}
              placeholder={isPasswordType ? 'Enter password' : 'Enter value'}
              disabled={!editForm.type}
              suffix={isPasswordType ? (
                <Button
                  type="text"
                  size="small"
                  icon={editingPasswordVisible ? <EyeInvisibleOutlined /> : <EyeOutlined />}
                  onClick={() => setEditingPasswordVisible(!editingPasswordVisible)}
                  style={{ padding: 0, height: 'auto' }}
                />
              ) : null}
            />
          );
        }
        return renderValue(text, record);
      }
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      width: '22%',
      onCell: (record) => ({
        onDoubleClick: () => {
          if (!isEditing(record)) {
            edit(record);
          }
        }
      }),
      render: (text, record) => {
        if (isEditing(record)) {
          return (
            <Input
              size="small"
              value={editForm.description}
              onChange={(e) => {
                const newForm = { ...editForm, description: e.target.value };
                setEditForm(newForm);
                editFormRef.current = newForm;
              }}
              placeholder="Optional description"
              style={{ fontSize: 11 }}
              disabled={!editForm.type}
            />
          );
        }
        return <span style={{ fontSize: 11, color: '#8c8c8c' }}>{text || '-'}</span>;
      }
    },
    {
      title: 'Actions',
      key: 'actions',
      width: '15%',
      render: (_, record) => {
        if (isEditing(record)) {
          return (
            <Space size="small">
              <Button 
                type="link"
                size="small"
                onClick={() => save(record.id)}
                style={{ padding: 0, fontSize: 11 }}
              >
                Save
              </Button>
              <Button 
                type="link"
                size="small"
                onClick={cancel}
                style={{ padding: 0, fontSize: 11 }}
              >
                Cancel
              </Button>
            </Space>
          );
        }
        return (
          <Space size="small" direction="vertical" style={{ width: '100%' }}>
            <Space size="small">
              <Tooltip title="Copy">
                <Button 
                  type="text"
                  size="small" 
                  icon={<CopyOutlined style={{ fontSize: 12 }} />}
                  onClick={() => onCopyVariable(record.value)}
                  style={{ padding: '0 4px' }}
                />
              </Tooltip>
              <Tooltip title="Edit">
                <Button 
                  type="text"
                  size="small" 
                  icon={<EditOutlined style={{ fontSize: 12 }} />} 
                  onClick={() => edit(record)}
                  style={{ padding: '0 4px' }}
                />
              </Tooltip>
              <Tooltip title="Delete">
                <Button 
                  type="text"
                  size="small" 
                  danger 
                  icon={<DeleteOutlined style={{ fontSize: 12 }} />}
                  onClick={() => onDeleteVariable(record.id)}
                  style={{ padding: '0 4px' }}
                />
              </Tooltip>
            </Space>
            {record.updatedBy && (
              <div style={{ fontSize: 9, color: '#8c8c8c', marginTop: 2 }}>
                <div>v{record.version || '1'} • {record.updatedBy}</div>
                <div>{new Date(record.updatedAt).toLocaleString()}</div>
              </div>
            )}
          </Space>
        );
      }
    }
  ];

  return (
    <div 
      style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#fff' }}
      onClick={handleClickOutside}
    >
      <div style={{ 
        padding: '12px 16px', 
        borderBottom: '1px solid #f0f0f0',
        background: '#fafafa'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <h1 style={{ fontSize: 16, margin: 0, fontWeight: 600 }}>{environment.name}</h1>
            <p style={{ margin: 0, color: '#595959', fontSize: 11 }}>{environment.description || 'No description'}</p>
          </div>

          <Space size="small">
            <Button 
              size="small" 
              icon={<CloudDownloadOutlined />} 
              onClick={onOpenImportManager}
              style={{ fontSize: 12 }}
              title="Import Variables"
            >
              Import
            </Button>
            <Button size="small" icon={<EditOutlined />} onClick={onEdit} style={{ fontSize: 12 }}>Edit</Button>
            <Button size="small" danger icon={<DeleteOutlined />} onClick={onDelete} style={{ fontSize: 11 }}>Delete</Button>
          </Space>
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: 10 }}>
        <Card 
          title={<span style={{ fontSize: 13, fontWeight: 600 }}>Environment Variables</span>}
          style={{ borderRadius: 3 }}
          size="small"
          extra={
            <Button size="small" type="primary" icon={<PlusOutlined />} onClick={onAddVariable} style={{ fontSize: 11 }}>
              Add Variable
            </Button>
          }
          bodyStyle={{ padding: 0 }}
        >
          <Table 
            dataSource={variables} 
            columns={columns} 
            rowKey="id"
            size="small"
            pagination={false}
            bordered
            loading={loading}
            locale={{
              emptyText: (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="No variables yet"
                  style={{ padding: '20px 0' }}
                />
              )
            }}
          />
        </Card>
      </div>
    </div>
  );
}