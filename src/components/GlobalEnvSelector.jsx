import React, { useState, useRef, useEffect } from 'react';
import { Layout, List, Input, Button, Table, Modal, message, Tag, Space, Card, Empty, Select, Tooltip, Form, Drawer, Spin, Divider, Upload, Radio, Dropdown } from 'antd';
import { 
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  CopyOutlined,
  SearchOutlined,
  DatabaseOutlined,
  EyeOutlined,
  EyeInvisibleOutlined,
  LockOutlined,
  FileTextOutlined,
  GlobalOutlined,
  CloudOutlined,
  LinkOutlined,
  UploadOutlined,
  StarOutlined,
  StarFilled,
  PushpinOutlined,
  PushpinFilled,
  CopyTwoTone,
  HolderOutlined,
  DownloadOutlined,
  MoreOutlined
} from '@ant-design/icons';

const { Content, Header } = Layout;
const { Option } = Select;

// Global Environment Selector Component
function GlobalEnvSelector({ environments, activeEnv, onSelect }) {
  return (
    <div style={{ 
      position: 'absolute',
      top: 12,
      right: 16,
      zIndex: 1000
    }}>
      <Space>
        <span style={{ fontSize: 12, color: '#8c8c8c' }}>Active Environment:</span>
        <Select
          value={activeEnv?.id}
          onChange={(id) => onSelect(environments.find(e => e.id === id))}
          style={{ width: 200 }}
          size="small"
        >
          {environments.map(env => (
            <Option key={env.id} value={env.id}>
              <Space>
                {env.isFavorite && <StarFilled style={{ color: '#faad14', fontSize: 10 }} />}
                {env.isPinned && <PushpinFilled style={{ color: '#1677ff', fontSize: 10 }} />}
                {env.name}
                {env.visibility === 'private' && <LockOutlined style={{ fontSize: 10, color: '#ff4d4f' }} />}
              </Space>
            </Option>
          ))}
        </Select>
      </Space>
    </div>
  );
}

// Import Drawer Component
function ImportDrawer({ open, onClose, onImport, selectedEnv }) {
  const [importType, setImportType] = useState('azure');
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [fileList, setFileList] = useState([]);
  const [vaultSecrets, setVaultSecrets] = useState([]);
  const [selectedSecrets, setSelectedSecrets] = useState([]);
  const [connected, setConnected] = useState(false);

  const handleAzureConnect = async (values) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const mockSecrets = [
        { id: 1, name: 'db-password', value: 'P@ssw0rd123!', type: 'password' },
        { id: 2, name: 'api-key', value: 'sk-1234567890abcdef', type: 'password' },
        { id: 3, name: 'connection-string', value: 'Server=localhost;Database=mydb', type: 'text' },
        { id: 4, name: 'jwt-secret', value: 'superSecretKey456', type: 'password' },
        { id: 5, name: 'smtp-host', value: 'smtp.gmail.com:587', type: 'hostport' }
      ];
      
      setVaultSecrets(mockSecrets);
      setConnected(true);
      message.success('Connected to Azure Key Vault successfully');
    } catch (error) {
      message.error('Failed to connect to Azure Key Vault');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (info) => {
    setFileList(info.fileList.slice(-1));
    
    if (info.file.status === 'done' || info.file.originFileObj) {
      const file = info.file.originFileObj || info.file;
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          let parsedData = [];
          
          if (file.name.endsWith('.json')) {
            const json = JSON.parse(e.target.result);
            parsedData = Object.entries(json).map(([key, value], index) => ({
              id: Date.now() + index,
              name: key,
              value: String(value),
              type: typeof value === 'string' && value.length > 20 ? 'password' : 'text'
            }));
          } else if (file.name.endsWith('.csv')) {
            const lines = e.target.result.split('\n').filter(line => line.trim());
            parsedData = lines.slice(1).map((line, index) => {
              const [key, value, type] = line.split(',').map(s => s.trim());
              return {
                id: Date.now() + index,
                name: key,
                value: value || '',
                type: type || 'text'
              };
            });
          }
          
          setVaultSecrets(parsedData);
          setConnected(true);
          message.success(`Parsed ${parsedData.length} variables from file`);
        } catch (error) {
          message.error('Failed to parse file');
        }
      };
      
      reader.readAsText(file);
    }
  };

  const handleImportSecrets = () => {
    if (selectedSecrets.length === 0) {
      message.warning('Please select at least one secret to import');
      return;
    }

    const secretsToImport = vaultSecrets.filter(s => 
      selectedSecrets.includes(s.id)
    ).map(s => ({
      key: s.name.toUpperCase().replace(/[- ]/g, '_'),
      value: s.value,
      type: s.type,
      description: importType === 'azure' ? `Imported from Azure Key Vault: ${s.name}` : `Imported from file: ${s.name}`,
      environment: selectedEnv?.name || '',
      visibility: 'private',
      isNew: true
    }));

    onImport(secretsToImport);
    message.success(`Imported ${secretsToImport.length} secret(s)`);
    handleClose();
  };

  const handleClose = () => {
    form.resetFields();
    setVaultSecrets([]);
    setSelectedSecrets([]);
    setConnected(false);
    setFileList([]);
    setImportType('azure');
    onClose();
  };

  return (
    <Drawer
      title={
        <Space>
          <UploadOutlined style={{ fontSize: 18, color: '#1677ff' }} />
          <span>Import Variables</span>
        </Space>
      }
      placement="right"
      onClose={handleClose}
      open={open}
      width={600}
      bodyStyle={{ padding: '16px' }}
    >
      {!connected ? (
        <div>
          <Radio.Group 
            value={importType} 
            onChange={(e) => setImportType(e.target.value)}
            style={{ marginBottom: 16, width: '100%' }}
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              <Radio value="azure">
                <Space>
                  <CloudOutlined style={{ color: '#0078d4' }} />
                  Azure Key Vault
                </Space>
              </Radio>
              <Radio value="aws">
                <Space>
                  <CloudOutlined style={{ color: '#ff9900' }} />
                  AWS Secrets Manager
                </Space>
              </Radio>
              <Radio value="file">
                <Space>
                  <FileTextOutlined style={{ color: '#52c41a' }} />
                  File Upload (JSON, CSV, Excel)
                </Space>
              </Radio>
            </Space>
          </Radio.Group>

          <Divider style={{ margin: '16px 0' }} />

          {importType === 'azure' && (
            <Form
              form={form}
              layout="vertical"
              onFinish={handleAzureConnect}
            >
              <Form.Item
                label="Vault Name"
                name="vaultName"
                rules={[{ required: true, message: 'Please enter vault name' }]}
              >
                <Input placeholder="my-keyvault" />
              </Form.Item>

              <Form.Item
                label="Tenant ID"
                name="tenantId"
                rules={[{ required: true, message: 'Please enter tenant ID' }]}
              >
                <Input placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" />
              </Form.Item>

              <Form.Item
                label="Client ID"
                name="clientId"
                rules={[{ required: true, message: 'Please enter client ID' }]}
              >
                <Input placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" />
              </Form.Item>

              <Form.Item
                label="Client Secret"
                name="clientSecret"
                rules={[{ required: true, message: 'Please enter client secret' }]}
              >
                <Input.Password placeholder="Enter your client secret" />
              </Form.Item>

              <Button 
                type="primary" 
                htmlType="submit" 
                block 
                loading={loading}
                icon={<LinkOutlined />}
              >
                Connect to Vault
              </Button>
            </Form>
          )}

          {importType === 'aws' && (
            <Form
              form={form}
              layout="vertical"
              onFinish={handleAzureConnect}
            >
              <Form.Item
                label="Region"
                name="region"
                rules={[{ required: true }]}
              >
                <Select placeholder="Select AWS Region">
                  <Option value="us-east-1">US East (N. Virginia)</Option>
                  <Option value="us-west-2">US West (Oregon)</Option>
                  <Option value="eu-west-1">EU (Ireland)</Option>
                </Select>
              </Form.Item>

              <Form.Item
                label="Access Key ID"
                name="accessKeyId"
                rules={[{ required: true }]}
              >
                <Input placeholder="AKIAIOSFODNN7EXAMPLE" />
              </Form.Item>

              <Form.Item
                label="Secret Access Key"
                name="secretAccessKey"
                rules={[{ required: true }]}
              >
                <Input.Password placeholder="wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY" />
              </Form.Item>

              <Button 
                type="primary" 
                htmlType="submit" 
                block 
                loading={loading}
                icon={<LinkOutlined />}
              >
                Connect to AWS
              </Button>
            </Form>
          )}

          {importType === 'file' && (
            <div>
              <Upload.Dragger
                fileList={fileList}
                onChange={handleFileUpload}
                beforeUpload={() => false}
                accept=".json,.csv,.xlsx,.xls"
                maxCount={1}
              >
                <p className="ant-upload-drag-icon">
                  <UploadOutlined style={{ fontSize: 48, color: '#1677ff' }} />
                </p>
                <p className="ant-upload-text">Click or drag file to upload</p>
                <p className="ant-upload-hint">
                  Support for JSON, CSV, and Excel files
                </p>
              </Upload.Dragger>

              <Card size="small" style={{ marginTop: 16, background: '#f6f8fb' }}>
                <p style={{ fontSize: 11, color: '#8c8c8c', margin: 0 }}>
                  <strong>Expected format:</strong><br />
                  JSON: {`{"KEY": "value", "PASSWORD": "secret"}`}<br />
                  CSV: KEY,VALUE,TYPE (headers required)
                </p>
              </Card>
            </div>
          )}
        </div>
      ) : (
        <div>
          <div style={{ marginBottom: 16, padding: 12, background: '#f6ffed', borderRadius: 4, border: '1px solid #b7eb8f' }}>
            <Space size="small">
              <span style={{ color: '#52c41a', fontWeight: 600 }}>✓ Connected</span>
              <span style={{ fontSize: 12, color: '#8c8c8c' }}>
                Found {vaultSecrets.length} secrets
              </span>
            </Space>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h4 style={{ margin: 0, fontWeight: 600 }}>Select Secrets to Import</h4>
            <Space>
              <Button 
                size="small" 
                type="link"
                onClick={() => setSelectedSecrets(vaultSecrets.map(s => s.id))}
              >
                Select All
              </Button>
              <Button 
                size="small" 
                type="link"
                onClick={() => setSelectedSecrets([])}
              >
                Clear
              </Button>
            </Space>
          </div>
          
          <div style={{ border: '1px solid #f0f0f0', borderRadius: 4, maxHeight: 400, overflow: 'auto' }}>
            {vaultSecrets.map(secret => (
              <div
                key={secret.id}
                style={{
                  padding: 12,
                  borderBottom: '1px solid #f0f0f0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  cursor: 'pointer',
                  background: selectedSecrets.includes(secret.id) ? '#f0f5ff' : 'transparent'
                }}
                onClick={() => {
                  if (selectedSecrets.includes(secret.id)) {
                    setSelectedSecrets(selectedSecrets.filter(id => id !== secret.id));
                  } else {
                    setSelectedSecrets([...selectedSecrets, secret.id]);
                  }
                }}
              >
                <input
                  type="checkbox"
                  checked={selectedSecrets.includes(secret.id)}
                  onChange={() => {}}
                  style={{ cursor: 'pointer' }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <code style={{ 
                      fontFamily: 'Monaco, monospace', 
                      fontSize: 12,
                      fontWeight: 500
                    }}>
                      {secret.name}
                    </code>
                    <Tag color={secret.type === 'password' ? 'red' : secret.type === 'hostport' ? 'blue' : 'green'} style={{ fontSize: 10 }}>
                      {secret.type === 'hostport' ? 'host' : secret.type}
                    </Tag>
                  </div>
                  <code style={{ 
                    fontSize: 10, 
                    color: '#8c8c8c',
                    fontFamily: 'Monaco, monospace'
                  }}>
                    {secret.type === 'password' ? '•'.repeat(12) : secret.value}
                  </code>
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
            <Button block onClick={() => setConnected(false)}>
              Back
            </Button>
            <Button 
              type="primary" 
              block 
              onClick={handleImportSecrets}
              disabled={selectedSecrets.length === 0}
            >
              Import {selectedSecrets.length > 0 ? `(${selectedSecrets.length})` : ''}
            </Button>
          </div>
        </div>
      )}
    </Drawer>
  );
}

// Environment Panel Component
function EnvironmentPanel({ environments, selectedEnv, onSelect, onAdd, onToggleFavorite, onTogglePin, onDuplicate, onReorder }) {
  const [searchText, setSearchText] = useState('');
  const [draggedItem, setDraggedItem] = useState(null);

  const filteredEnvironments = environments.filter(env =>
    env.name.toLowerCase().includes(searchText.toLowerCase())
  );

  const pinnedEnvs = filteredEnvironments.filter(e => e.isPinned);
  const unpinnedEnvs = filteredEnvironments.filter(e => !e.isPinned);
  const sortedEnvs = [...pinnedEnvs, ...unpinnedEnvs];

  const handleDragStart = (e, env) => {
    setDraggedItem(env);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e, targetEnv) => {
    e.preventDefault();
    if (draggedItem && draggedItem.id !== targetEnv.id) {
      onReorder(draggedItem, targetEnv);
    }
    setDraggedItem(null);
  };

  return (
    <div style={{ 
      width: 280, 
      borderRight: '1px solid #f0f0f0', 
      background: '#fafafa',
      display: 'flex',
      flexDirection: 'column',
      height: '100%'
    }}>
      <div style={{ padding: 12, background: '#fff', borderBottom: '1px solid #f0f0f0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <h3 style={{ margin: 0, fontSize: 13, fontWeight: 600 }}>Environments</h3>
          <Button size="small" type="primary" icon={<PlusOutlined />} onClick={onAdd} />
        </div>
        <Input
          size="small"
          placeholder="Search environments..."
          prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
      </div>
      
      <div style={{ flex: 1, overflow: 'auto' }}>
        {sortedEnvs.map((env) => {
          const menu = {
            items: [
              {
                key: 'favorite',
                icon: env.isFavorite ? <StarFilled /> : <StarOutlined />,
                label: env.isFavorite ? 'Remove from Favorites' : 'Add to Favorites',
                onClick: () => onToggleFavorite(env.id)
              },
              {
                key: 'pin',
                icon: env.isPinned ? <PushpinFilled /> : <PushpinOutlined />,
                label: env.isPinned ? 'Unpin' : 'Pin to Top',
                onClick: () => onTogglePin(env.id)
              },
              {
                key: 'duplicate',
                icon: <CopyTwoTone />,
                label: 'Duplicate',
                onClick: () => onDuplicate(env)
              }
            ]
          };

          return (
            <div
              key={env.id}
              draggable
              onDragStart={(e) => handleDragStart(e, env)}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, env)}
              style={{
                padding: '10px 12px',
                cursor: 'grab',
                background: selectedEnv?.id === env.id ? '#fff' : 'transparent',
                borderLeft: selectedEnv?.id === env.id ? '3px solid #1677ff' : '3px solid transparent',
                borderBottom: '1px solid #f0f0f0',
                transition: 'all 0.2s',
                opacity: draggedItem?.id === env.id ? 0.5 : 1
              }}
              onClick={() => onSelect(env)}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                <HolderOutlined style={{ fontSize: 12, color: '#bfbfbf', marginTop: 4, cursor: 'grab' }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4 }}>
                    {env.isFavorite && <StarFilled style={{ fontSize: 12, color: '#faad14' }} />}
                    {env.isPinned && <PushpinFilled style={{ fontSize: 12, color: '#1677ff' }} />}
                    <span style={{ fontWeight: 500, fontSize: 12, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {env.name}
                    </span>
                    {env.visibility === 'private' && <LockOutlined style={{ fontSize: 10, color: '#ff4d4f' }} />}
                  </div>
                  {env.isActive && <Tag color="success" style={{ fontSize: 9, padding: '0 4px', marginBottom: 4 }}>Active</Tag>}
                  <div style={{ fontSize: 10, color: '#8c8c8c', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {env.baseUrl}
                  </div>
                </div>
                <Dropdown menu={menu} trigger={['click']}>
                  <Button 
                    type="text" 
                    size="small" 
                    icon={<MoreOutlined />}
                    onClick={(e) => e.stopPropagation()}
                    style={{ padding: '0 4px' }}
                  />
                </Dropdown>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Resizable Column Component
function ResizableTitle(props) {
  const { onResize, width, ...restProps } = props;
  const [resizing, setResizing] = useState(false);

  if (!width || !onResize) {
    return <th {...restProps} />;
  }

  return (
    <th {...restProps} style={{ ...restProps.style, position: 'relative' }}>
      <div
        style={{
          position: 'absolute',
          right: -5,
          top: 0,
          bottom: 0,
          width: 10,
          cursor: 'col-resize',
          zIndex: 1,
          background: resizing ? '#1677ff' : 'transparent'
        }}
        onMouseDown={(e) => {
          setResizing(true);
          const startX = e.pageX;
          const startWidth = width;

          const handleMouseMove = (e) => {
            const newWidth = startWidth + (e.pageX - startX);
            onResize(newWidth > 50 ? newWidth : 50);
          };

          const handleMouseUp = () => {
            setResizing(false);
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
          };

          document.addEventListener('mousemove', handleMouseMove);
          document.addEventListener('mouseup', handleMouseUp);
        }}
      />
    </th>
  );
}

// Environment Details Component
function EnvironmentDetails({ 
  environment, 
  variables, 
  onEdit, 
  onDelete, 
  onSetActive, 
  onAddVariable, 
  onEditVariable, 
  onDeleteVariable, 
  onCopyVariable, 
  onOpenImport,
  globalSearchTerm 
}) {
  const [editingKey, setEditingKey] = useState('');
  const [editForm, setEditForm] = useState({ key: '', value: '', type: 'text', description: '', visibility: 'public' });
  const [visiblePasswords, setVisiblePasswords] = useState({});
  const [editingPasswordVisible, setEditingPasswordVisible] = useState(false);
  const [columnWidths, setColumnWidths] = useState({
    type: 100,
    key: 180,
    value: 250,
    description: 200,
    visibility: 100,
    actions: 150
  });

  const handleResize = (columnKey) => (width) => {
    setColumnWidths(prev => ({ ...prev, [columnKey]: width }));
  };

  useEffect(() => {
    if (environment) {
      const newRow = variables.find(v => v.isNew && v.environment === environment.name);
      if (newRow && editingKey !== newRow.id) {
        setEditForm({ 
          key: newRow.key, 
          value: newRow.value, 
          type: newRow.type, 
          description: newRow.description || '',
          visibility: newRow.visibility || 'public'
        });
        setEditingKey(newRow.id);
        setEditingPasswordVisible(false);
      }
    }
  }, [variables, environment, editingKey]);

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
        <h3 style={{ color: '#8c8c8c', fontSize: 14, marginBottom: 4 }}>Select an environment</h3>
        <p style={{ color: '#bfbfbf', fontSize: 12 }}>
          Choose an environment from the sidebar or create a new one
        </p>
      </div>
    );
  }

  const isEditing = (record) => record.id === editingKey;

  const edit = (record) => {
    setEditForm({ 
      key: record.key, 
      value: record.value, 
      type: record.type, 
      description: record.description || '',
      visibility: record.visibility || 'public'
    });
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

  const save = (id) => {
    if (!editForm.type || !editForm.key || !editForm.value) {
      message.error('Please fill in Type, Key, and Value fields');
      return;
    }
    
    const variable = { id, ...editForm };
    onEditVariable(variable);
    setEditingKey('');
    setEditingPasswordVisible(false);
  };

  const togglePasswordVisibility = (id) => {
    setVisiblePasswords(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const renderValue = (text, record) => {
    const isPassword = record.type === 'password';
    const isPrivate = record.visibility === 'private';
    const isVisible = visiblePasswords[record.id];
    
    if ((isPassword || isPrivate) && !isVisible) {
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
            {'•'.repeat(Math.min(text.length, 12))}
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

    if ((isPassword || isPrivate) && isVisible) {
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
      width: columnWidths.type,
      onHeaderCell: () => ({
        width: columnWidths.type,
        onResize: handleResize('type')
      }),
      render: (text, record) => {
        if (isEditing(record)) {
          return (
            <Select
              size="small"
              value={editForm.type}
              onChange={(value) => {
                setEditForm({ ...editForm, type: value });
                setEditingPasswordVisible(false);
              }}
              style={{ width: '100%' }}
            >
              <Option value="text">Text</Option>
              <Option value="password">Password</Option>
              <Option value="hostport">Host</Option>
            </Select>
          );
        }
        const color = text === 'password' ? 'red' : text === 'hostport' ? 'blue' : 'green';
        return (
          <Tag color={color} style={{ fontSize: 10, margin: 0 }}>
            {text === 'hostport' ? 'Host' : text}
          </Tag>
        );
      }
    },
    {
      title: 'Key',
      dataIndex: 'key',
      key: 'key',
      width: columnWidths.key,
      onHeaderCell: () => ({
        width: columnWidths.key,
        onResize: handleResize('key')
      }),
      render: (text, record) => {
        if (isEditing(record)) {
          return (
            <Input
              size="small"
              value={editForm.key}
              onChange={(e) => setEditForm({ ...editForm, key: e.target.value })}
              style={{ fontFamily: 'Monaco, monospace', fontSize: 11 }}
              disabled={!editForm.type}
              placeholder="Enter key"
            />
          );
        }
        const isHighlighted = globalSearchTerm && text.toLowerCase().includes(globalSearchTerm.toLowerCase());
        return (
          <code style={{ 
            background: isHighlighted ? '#fffb8f' : '#f5f5f5',
            padding: '2px 6px', 
            borderRadius: 3, 
            fontSize: 11,
            fontFamily: 'Monaco, monospace',
            fontWeight: isHighlighted ? 600 : 400
          }}>
            {text}
          </code>
        );
      }
    },
    {
      title: 'Value',
      dataIndex: 'value',
      key: 'value',
      width: columnWidths.value,
      onHeaderCell: () => ({
        width: columnWidths.value,
        onResize: handleResize('value')
      }),
      render: (text, record) => {
        if (isEditing(record)) {
          const isPasswordType = editForm.type === 'password';
          const isHostPortType = editForm.type === 'hostport';
          
          if (isHostPortType) {
            return (
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ fontFamily: 'Monaco, monospace', fontSize: 12, color: '#8c8c8c' }}>{'{'}</span>
                <Input
                  size="small"
                  value={editForm.value}
                  onChange={(e) => setEditForm({ ...editForm, value: e.target.value })}
                  style={{ fontFamily: 'Monaco, monospace', fontSize: 11, flex: 1 }}
                  placeholder="localhost:8080"
                  disabled={!editForm.type}
                />
                <span style={{ fontFamily: 'Monaco, monospace', fontSize: 12, color: '#8c8c8c' }}>{'}'}</span>
              </div>
            );
          }

          return (
            <Input
              size="small"
              type={isPasswordType && !editingPasswordVisible ? 'password' : 'text'}
              value={editForm.value}
              onChange={(e) => setEditForm({ ...editForm, value: e.target.value })}
              style={{ fontFamily: 'Monaco, monospace', fontSize: 11 }}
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
      width: columnWidths.description,
      onHeaderCell: () => ({
        width: columnWidths.description,
        onResize: handleResize('description')
      }),
      render: (text, record) => {
        if (isEditing(record)) {
          return (
            <Input
              size="small"
              value={editForm.description}
              onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
              placeholder="Optional description"
              style={{ fontSize: 11 }}
              disabled={!editForm.type}
            />
          );
        }
        const isHighlighted = globalSearchTerm && text && text.toLowerCase().includes(globalSearchTerm.toLowerCase());
        return (
          <span style={{ 
            fontSize: 11, 
            color: '#8c8c8c',
            background: isHighlighted ? '#fffb8f' : 'transparent',
            padding: isHighlighted ? '2px 4px' : 0,
            borderRadius: isHighlighted ? 3 : 0,
            fontWeight: isHighlighted ? 600 : 400
          }}>
            {text || '-'}
          </span>
        );
      }
    },
    {
      title: 'Visibility',
      dataIndex: 'visibility',
      key: 'visibility',
      width: columnWidths.visibility,
      onHeaderCell: () => ({
        width: columnWidths.visibility,
        onResize: handleResize('visibility')
      }),
      render: (text, record) => {
        if (isEditing(record)) {
          return (
            <Select
              size="small"
              value={editForm.visibility}
              onChange={(value) => setEditForm({ ...editForm, visibility: value })}
              style={{ width: '100%' }}
              disabled={!editForm.type}
            >
              <Option value="public">
                <Space><GlobalOutlined style={{ fontSize: 10 }} />Public</Space>
              </Option>
              <Option value="private">
                <Space><LockOutlined style={{ fontSize: 10 }} />Private</Space>
              </Option>
            </Select>
          );
        }
        return (
          <Tag 
            color={text === 'private' ? 'red' : 'green'} 
            icon={text === 'private' ? <LockOutlined /> : <GlobalOutlined />}
            style={{ fontSize: 10, margin: 0 }}
          >
            {text}
          </Tag>
        );
      }
    },
    {
      title: 'Actions',
      key: 'actions',
      width: columnWidths.actions,
      onHeaderCell: () => ({
        width: columnWidths.actions,
        onResize: handleResize('actions')
      }),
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
        );
      }
    }
  ];

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#fff' }}>
      <div style={{ 
        padding: '12px 16px', 
        borderBottom: '1px solid #f0f0f0',
        background: '#fafafa'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <h1 style={{ fontSize: 16, margin: 0, fontWeight: 600 }}>{environment.name}</h1>
              {environment.isActive && <Tag color="success" style={{ fontSize: 10 }}>Active</Tag>}
              {environment.isFavorite && <StarFilled style={{ fontSize: 14, color: '#faad14' }} />}
              {environment.isPinned && <PushpinFilled style={{ fontSize: 14, color: '#1677ff' }} />}
              {environment.visibility === 'private' && (
                <Tag color="red" icon={<LockOutlined />} style={{ fontSize: 10 }}>Private</Tag>
              )}
            </div>
            <p style={{ margin: 0, color: '#595959', fontSize: 11 }}>{environment.baseUrl}</p>
          </div>

          <Space size="small">
            <Button 
              size="small" 
              icon={<UploadOutlined />} 
              onClick={onOpenImport}
              style={{ fontSize: 11 }}
            >
              Import
            </Button>
            {!environment.isActive && (
              <Button size="small" onClick={onSetActive} style={{ fontSize: 11 }}>Set Active</Button>
            )}
            <Button size="small" icon={<EditOutlined />} onClick={onEdit} style={{ fontSize: 11 }}>Edit</Button>
            <Button size="small" danger icon={<DeleteOutlined />} onClick={onDelete} style={{ fontSize: 11 }}>Delete</Button>
          </Space>
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: 10 }}>
        <Card 
          title={
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>Environment Variables</span>
              {globalSearchTerm && (
                <Tag color="blue" style={{ fontSize: 11 }}>
                  Searching: "{globalSearchTerm}"
                </Tag>
              )}
            </div>
          }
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
            components={{
              header: {
                cell: ResizableTitle,
              },
            }}
            locale={{
              emptyText: (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description={globalSearchTerm ? "No matching variables found" : "No variables yet"}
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

// Main Component
export default function EnvironmentSettings() {
  const [environments, setEnvironments] = useState([
    { id: 1, name: 'Development', baseUrl: 'http://localhost:3000', isActive: true, isFavorite: true, isPinned: true, visibility: 'public', order: 0 },
    { id: 2, name: 'Staging', baseUrl: 'https://staging.api.example.com', isActive: false, isFavorite: false, isPinned: false, visibility: 'public', order: 1 },
    { id: 3, name: 'Production', baseUrl: 'https://api.example.com', isActive: false, isFavorite: false, isPinned: false, visibility: 'private', order: 2 }
  ]);
  
  const [variables, setVariables] = useState([
    { id: 1, key: 'API_KEY', value: 'abc123xyz', type: 'text', description: 'Main API key', environment: 'Development', visibility: 'public', isNew: false },
    { id: 2, key: 'AUTH_TOKEN', value: 'token_dev_123', type: 'password', description: 'Authentication token', environment: 'Development', visibility: 'private', isNew: false },
    { id: 3, key: 'DB_HOST', value: 'localhost:5432', type: 'hostport', description: 'Database connection', environment: 'Development', visibility: 'public', isNew: false }
  ]);

  const [selectedEnv, setSelectedEnv] = useState(environments[0]);
  const [isEnvModalOpen, setIsEnvModalOpen] = useState(false);
  const [editingEnv, setEditingEnv] = useState(null);
  const [importDrawerOpen, setImportDrawerOpen] = useState(false);
  const [globalSearchTerm, setGlobalSearchTerm] = useState('');
  
  const [envForm] = Form.useForm();

  const handleSelectEnvironment = (env) => {
    setSelectedEnv(env);
  };

  const handleAddEnvironment = () => {
    setEditingEnv(null);
    envForm.resetFields();
    setIsEnvModalOpen(true);
  };

  const handleEditEnvironment = () => {
    setEditingEnv(selectedEnv);
    envForm.setFieldsValue({
      name: selectedEnv.name,
      baseUrl: selectedEnv.baseUrl,
      visibility: selectedEnv.visibility
    });
    setIsEnvModalOpen(true);
  };

  const handleDeleteEnvironment = () => {
    Modal.confirm({
      title: 'Delete Environment',
      content: `Are you sure you want to delete "${selectedEnv.name}"?`,
      okText: 'Delete',
      okType: 'danger',
      onOk() {
        setEnvironments(environments.filter(e => e.id !== selectedEnv.id));
        setVariables(variables.filter(v => v.environment !== selectedEnv.name));
        setSelectedEnv(environments.find(e => e.id !== selectedEnv.id) || null);
        message.success('Environment deleted successfully');
      }
    });
  };

  const handleSaveEnvironment = (values) => {
    if (editingEnv) {
      const updatedEnv = { ...editingEnv, ...values };
      setEnvironments(environments.map(e => 
        e.id === editingEnv.id ? updatedEnv : e
      ));
      setSelectedEnv(updatedEnv);
      message.success('Environment updated successfully');
    } else {
      const newEnv = {
        id: Date.now(),
        ...values,
        isActive: false,
        isFavorite: false,
        isPinned: false,
        order: environments.length
      };
      setEnvironments([...environments, newEnv]);
      message.success('Environment created successfully');
    }
    setIsEnvModalOpen(false);
  };

  const handleSetActive = () => {
    setEnvironments(environments.map(e => ({
      ...e,
      isActive: e.id === selectedEnv.id
    })));
    setSelectedEnv({ ...selectedEnv, isActive: true });
    message.success(`${selectedEnv.name} is now the active environment`);
  };

  const handleToggleFavorite = (id) => {
    setEnvironments(environments.map(e => 
      e.id === id ? { ...e, isFavorite: !e.isFavorite } : e
    ));
    if (selectedEnv?.id === id) {
      setSelectedEnv({ ...selectedEnv, isFavorite: !selectedEnv.isFavorite });
    }
  };

  const handleTogglePin = (id) => {
    setEnvironments(environments.map(e => 
      e.id === id ? { ...e, isPinned: !e.isPinned } : e
    ));
    if (selectedEnv?.id === id) {
      setSelectedEnv({ ...selectedEnv, isPinned: !selectedEnv.isPinned });
    }
  };

  const handleDuplicate = (env) => {
    const newEnv = {
      ...env,
      id: Date.now(),
      name: `${env.name} (Copy)`,
      isActive: false,
      order: environments.length
    };
    setEnvironments([...environments, newEnv]);
    
    const envVars = variables.filter(v => v.environment === env.name);
    const newVars = envVars.map(v => ({
      ...v,
      id: Date.now() + Math.random(),
      environment: newEnv.name
    }));
    setVariables([...variables, ...newVars]);
    
    message.success(`Duplicated ${env.name} with ${envVars.length} variables`);
  };

  const handleReorder = (draggedEnv, targetEnv) => {
    const dragIndex = environments.findIndex(e => e.id === draggedEnv.id);
    const targetIndex = environments.findIndex(e => e.id === targetEnv.id);
    
    const newEnvs = [...environments];
    const [removed] = newEnvs.splice(dragIndex, 1);
    newEnvs.splice(targetIndex, 0, removed);
    
    setEnvironments(newEnvs.map((e, index) => ({ ...e, order: index })));
  };

  const handleAddVariable = () => {
    const newVar = {
      id: Date.now(),
      key: '',
      value: '',
      type: 'text',
      description: '',
      environment: selectedEnv.name,
      visibility: 'public',
      isNew: true
    };
    setVariables([...variables, newVar]);
  };

  const handleEditVariable = (variable) => {
    const existingVar = variables.find(v => v.id === variable.id);
    
    if (existingVar && existingVar.isNew) {
      const updatedVars = variables.map(v => 
        v.id === variable.id ? { ...v, ...variable, isNew: false } : v
      );
      setVariables(updatedVars);
      message.success('Variable created successfully');
    } else {
      const updatedVars = variables.map(v => 
        v.id === variable.id ? { ...v, ...variable } : v
      );
      setVariables(updatedVars);
      message.success('Variable updated successfully');
    }
  };

  const handleDeleteVariable = (id, skipConfirm = false) => {
    if (skipConfirm) {
      setVariables(variables.filter(v => v.id !== id));
      return;
    }
    
    Modal.confirm({
      title: 'Delete Variable',
      content: 'Are you sure you want to delete this variable?',
      okText: 'Delete',
      okType: 'danger',
      onOk() {
        setVariables(variables.filter(v => v.id !== id));
        message.success('Variable deleted successfully');
      }
    });
  };

  const handleCopyVariable = (value) => {
    navigator.clipboard.writeText(value);
    message.success('Copied to clipboard!');
  };

  const handleImportFromVault = (secretsToImport) => {
    const newVariables = secretsToImport.map(secret => ({
      ...secret,
      id: Date.now() + Math.random(),
      environment: selectedEnv.name,
      isNew: false
    }));
    setVariables([...variables, ...newVariables]);
  };

  const handleGlobalSearch = (searchTerm) => {
    setGlobalSearchTerm(searchTerm);
  };

  // Filter variables based on search
  const getFilteredVariables = () => {
    let filtered = variables.filter(v => v.environment === selectedEnv?.name);
    
    if (globalSearchTerm) {
      filtered = filtered.filter(v => 
        v.key.toLowerCase().includes(globalSearchTerm.toLowerCase()) ||
        (v.description && v.description.toLowerCase().includes(globalSearchTerm.toLowerCase())) ||
        (v.visibility !== 'private' && v.value.toLowerCase().includes(globalSearchTerm.toLowerCase()))
      );
    }
    
    return filtered;
  };

  // Get environments that match search
  const getSearchMatchingEnvs = () => {
    if (!globalSearchTerm) return [];
    
    return environments.filter(env => {
      const envVars = variables.filter(v => v.environment === env.name);
      return envVars.some(v => 
        v.key.toLowerCase().includes(globalSearchTerm.toLowerCase()) ||
        (v.description && v.description.toLowerCase().includes(globalSearchTerm.toLowerCase()))
      );
    });
  };

  const activeEnv = environments.find(e => e.isActive) || environments[0];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sidebar />
      <Layout>
        <Header style={{ 
          background: '#fff', 
          padding: '0 16px', 
          borderBottom: '1px solid #f0f0f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'relative'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Environment Settings</h2>
            <Input
              placeholder="Search across all environments..."
              prefix={<SearchOutlined />}
              style={{ width: 300 }}
              value={globalSearchTerm}
              onChange={(e) => handleGlobalSearch(e.target.value)}
              allowClear
            />
            {globalSearchTerm && getSearchMatchingEnvs().length > 0 && (
              <Tag color="blue">
                Found in {getSearchMatchingEnvs().length} environment(s)
              </Tag>
            )}
          </div>
          
          <GlobalEnvSelector 
            environments={environments}
            activeEnv={activeEnv}
            onSelect={(env) => {
              setEnvironments(environments.map(e => ({
                ...e,
                isActive: e.id === env.id
              })));
            }}
          />
        </Header>
        
        <Content style={{ display: 'flex', height: 'calc(100vh - 64px)' }}>
          <EnvironmentPanel
            environments={environments}
            selectedEnv={selectedEnv}
            onSelect={handleSelectEnvironment}
            onAdd={handleAddEnvironment}
            onToggleFavorite={handleToggleFavorite}
            onTogglePin={handleTogglePin}
            onDuplicate={handleDuplicate}
            onReorder={handleReorder}
          />

          <EnvironmentDetails
            environment={selectedEnv}
            variables={getFilteredVariables()}
            onEdit={handleEditEnvironment}
            onDelete={handleDeleteEnvironment}
            onSetActive={handleSetActive}
            onAddVariable={handleAddVariable}
            onEditVariable={handleEditVariable}
            onDeleteVariable={handleDeleteVariable}
            onCopyVariable={handleCopyVariable}
            onOpenImport={() => setImportDrawerOpen(true)}
            globalSearchTerm={globalSearchTerm}
          />
        </Content>
      </Layout>

      <Modal
        title={editingEnv ? 'Edit Environment' : 'New Environment'}
        open={isEnvModalOpen}
        onOk={() => envForm.submit()}
        onCancel={() => setIsEnvModalOpen(false)}
        width={480}
      >
        <Form
          form={envForm}
          layout="vertical"
          onFinish={handleSaveEnvironment}
          initialValues={{ visibility: 'public' }}
          style={{ marginTop: 16 }}
        >
          <Form.Item 
            label="Environment Name" 
            name="name"
            rules={[{ required: true, message: 'Please enter environment name' }]}
          >
            <Input placeholder="e.g., Development, Staging, Production" />
          </Form.Item>
          
          <Form.Item 
            label="Base URL" 
            name="baseUrl"
            rules={[{ required: true, message: 'Please enter base URL' }]}
          >
            <Input placeholder="https://api.example.com" />
          </Form.Item>

          <Form.Item 
            label="Visibility" 
            name="visibility"
            rules={[{ required: true }]}
          >
            <Radio.Group>
              <Radio value="public">
                <Space><GlobalOutlined />Public</Space>
              </Radio>
              <Radio value="private">
                <Space><LockOutlined />Private</Space>
              </Radio>
            </Radio.Group>
          </Form.Item>
        </Form>
      </Modal>

      <ImportDrawer
        open={importDrawerOpen}
        onClose={() => setImportDrawerOpen(false)}
        onImport={handleImportFromVault}
        selectedEnv={selectedEnv}
      />
    </Layout>
  );
}