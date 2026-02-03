import React, { useState } from 'react';
import { Drawer, Tabs, Button, Upload, Input, Select, Space, Table, message, Tag, Alert, Spin } from 'antd';
import {
  CloudUploadOutlined,
  FileTextOutlined,
  CloudOutlined,
  CheckCircleOutlined,
  LinkOutlined
} from '@ant-design/icons';

const { TabPane } = Tabs;
const { Option } = Select;
const { Dragger } = Upload;

// Main Import Manager Component
export default function ImportManager({ open, onClose, onImport, currentEnvironment }) {
  const [activeTab, setActiveTab] = useState('file');
  const [loading, setLoading] = useState(false);
  const [parsedData, setParsedData] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [fileType, setFileType] = useState(null);

  const handleClose = () => {
    setParsedData([]);
    setSelectedItems([]);
    setFileType(null);
    setActiveTab('file');
    onClose();
  };

  const handleImportSelected = () => {
    if (selectedItems.length === 0) {
      message.warning('Please select at least one item to import');
      return;
    }

    const itemsToImport = parsedData
      .filter((_, index) => selectedItems.includes(index))
      .map(item => ({
        key: item.key,
        value: item.value,
        type: item.type,
        description: item.description,
        environment: currentEnvironment,
        isNew: false,
        id: Date.now() + Math.random()
      }));

    onImport(itemsToImport);
    message.success(`Imported ${itemsToImport.length} variable(s) successfully`);
    handleClose();
  };

  return (
    <Drawer
      title={
        <Space>
          <CloudUploadOutlined style={{ fontSize: 18, color: '#1677ff' }} />
          <span>Import Variables</span>
        </Space>
      }
      placement="right"
      onClose={handleClose}
      open={open}
      width={700}
      footer={
        parsedData.length > 0 && (
          <div style={{ textAlign: 'right' }}>
            <Space>
              <Button onClick={handleClose}>Cancel</Button>
              <Button
                type="primary"
                onClick={handleImportSelected}
                disabled={selectedItems.length === 0}
              >
                Import Selected ({selectedItems.length})
              </Button>
            </Space>
          </div>
        )
      }
    >
      <Tabs activeKey={activeTab} onChange={setActiveTab}>
        <TabPane
          tab={
            <Space size={6}>
              <FileTextOutlined />
              <span>Files</span>
            </Space>
          }
          key="file"
        >
          <FileImportTab
            loading={loading}
            setLoading={setLoading}
            parsedData={parsedData}
            setParsedData={setParsedData}
            selectedItems={selectedItems}
            setSelectedItems={setSelectedItems}
            fileType={fileType}
            setFileType={setFileType}
          />
        </TabPane>

        <TabPane
          tab={
            <Space size={6}>
              <CloudOutlined />
              <span>Azure Key Vault</span>
            </Space>
          }
          key="azure"
        >
          <AzureKeyVaultTab
            loading={loading}
            setLoading={setLoading}
            parsedData={parsedData}
            setParsedData={setParsedData}
            selectedItems={selectedItems}
            setSelectedItems={setSelectedItems}
          />
        </TabPane>
      </Tabs>
    </Drawer>
  );
}

// File Import Tab Component
function FileImportTab({ loading, setLoading, parsedData, setParsedData, selectedItems, setSelectedItems, fileType, setFileType }) {
  
  const parseJSONFile = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target.result);
        const variables = [];

        if (Array.isArray(json)) {
          json.forEach(item => {
            if (item.key && item.value) {
              variables.push({
                key: item.key,
                value: item.value,
                type: item.type || 'text',
                description: item.description || ''
              });
            }
          });
        } else if (typeof json === 'object') {
          Object.entries(json).forEach(([key, value]) => {
            variables.push({
              key: key,
              value: typeof value === 'object' ? JSON.stringify(value) : String(value),
              type: 'text',
              description: ''
            });
          });
        }

        setParsedData(variables);
        setFileType('json');
        message.success(`Parsed ${variables.length} variables from JSON`);
      } catch (error) {
        message.error('Invalid JSON file');
      } finally {
        setLoading(false);
      }
    };
    reader.readAsText(file);
  };

  const parseCSVFile = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target.result;
        const lines = text.split('\n').filter(line => line.trim());
        const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
        
        const keyIndex = headers.findIndex(h => h.includes('key') || h.includes('name'));
        const valueIndex = headers.findIndex(h => h.includes('value'));
        const typeIndex = headers.findIndex(h => h.includes('type'));
        const descIndex = headers.findIndex(h => h.includes('desc'));

        const variables = lines.slice(1).map(line => {
          const values = line.split(',').map(v => v.trim());
          return {
            key: values[keyIndex] || '',
            value: values[valueIndex] || '',
            type: values[typeIndex] || 'text',
            description: values[descIndex] || ''
          };
        }).filter(v => v.key && v.value);

        setParsedData(variables);
        setFileType('csv');
        message.success(`Parsed ${variables.length} variables from CSV`);
      } catch (error) {
        message.error('Invalid CSV file');
      } finally {
        setLoading(false);
      }
    };
    reader.readAsText(file);
  };

  const parseDotEnvFile = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target.result;
        const lines = text.split('\n').filter(line => line.trim() && !line.startsWith('#'));
        
        const variables = lines.map(line => {
          const [key, ...valueParts] = line.split('=');
          const value = valueParts.join('=').trim().replace(/^["']|["']$/g, '');
          return {
            key: key.trim(),
            value: value,
            type: key.toLowerCase().includes('password') || key.toLowerCase().includes('secret') ? 'password' : 'text',
            description: ''
          };
        }).filter(v => v.key && v.value);

        setParsedData(variables);
        setFileType('env');
        message.success(`Parsed ${variables.length} variables from .env file`);
      } catch (error) {
        message.error('Invalid .env file');
      } finally {
        setLoading(false);
      }
    };
    reader.readAsText(file);
  };

  const uploadProps = {
    name: 'file',
    multiple: false,
    showUploadList: false,
    beforeUpload: (file) => {
      setLoading(true);
      setParsedData([]);
      setSelectedItems([]);

      const fileName = file.name.toLowerCase();
      
      if (fileName.endsWith('.json')) {
        parseJSONFile(file);
      } else if (fileName.endsWith('.csv')) {
        parseCSVFile(file);
      } else if (fileName.endsWith('.env') || fileName === '.env') {
        parseDotEnvFile(file);
      } else {
        setLoading(false);
        message.error('Unsupported file format. Please upload JSON, CSV, or .env files');
      }

      return false;
    }
  };

  return (
    <div>
      <Alert
        message="Supported Formats"
        description="Upload JSON, CSV, or .env files containing your environment variables"
        type="info"
        showIcon
        style={{ marginBottom: 16 }}
      />

      <Dragger {...uploadProps} style={{ marginBottom: 16 }}>
        <p className="ant-upload-drag-icon">
          <CloudUploadOutlined style={{ fontSize: 48, color: '#1677ff' }} />
        </p>
        <p className="ant-upload-text">Click or drag file to this area to upload</p>
        <p className="ant-upload-hint">
          Support for JSON, CSV, and .env files
        </p>
      </Dragger>

      {loading && (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin size="large" />
          <p style={{ marginTop: 16, color: '#8c8c8c' }}>Parsing file...</p>
        </div>
      )}

      {parsedData.length > 0 && !loading && (
        <PreviewTable
          data={parsedData}
          selectedItems={selectedItems}
          setSelectedItems={setSelectedItems}
          fileType={fileType}
        />
      )}
    </div>
  );
}

// Azure Key Vault Tab
function AzureKeyVaultTab({ loading, setLoading, parsedData, setParsedData, selectedItems, setSelectedItems }) {
  const [vaultName, setVaultName] = useState('');
  const [tenantId, setTenantId] = useState('');
  const [clientId, setClientId] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const [connectionString, setConnectionString] = useState('');
  const [connected, setConnected] = useState(false);
  const [useConnectionString, setUseConnectionString] = useState(false);

  const handleConnect = async () => {
    if (useConnectionString) {
      if (!connectionString) {
        message.error('Please enter connection string');
        return;
      }
    } else {
      if (!vaultName || !tenantId || !clientId || !clientSecret) {
        message.error('Please fill in all fields');
        return;
      }
    }

    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const mockSecrets = [
        { key: 'DB_PASSWORD', value: 'secret_pass_123', type: 'password', description: 'Database password' },
        { key: 'API_KEY', value: 'ak_live_abc123xyz', type: 'text', description: 'Production API key' },
        { key: 'JWT_SECRET', value: 'jwt_secret_xyz', type: 'password', description: 'JWT signing secret' },
        { key: 'REDIS_HOST', value: 'redis.example.com:6379', type: 'hostport', description: 'Redis connection' }
      ];
      
      setParsedData(mockSecrets);
      setConnected(true);
      message.success('Connected to Azure Key Vault successfully');
    } catch (error) {
      message.error('Failed to connect to Azure Key Vault');
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = () => {
    setConnected(false);
    setVaultName('');
    setTenantId('');
    setClientId('');
    setClientSecret('');
    setConnectionString('');
    setParsedData([]);
    setSelectedItems([]);
  };

  if (!connected) {
    return (
      <div>
        <Alert
          message="Azure Key Vault Connection"
          description="Connect to your Azure Key Vault to import secrets securely"
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
        />

        <div style={{ marginBottom: 16 }}>
          <Space>
            <Button
              type={!useConnectionString ? 'primary' : 'default'}
              size="small"
              onClick={() => setUseConnectionString(false)}
            >
              Manual Configuration
            </Button>
            <Button
              type={useConnectionString ? 'primary' : 'default'}
              size="small"
              onClick={() => setUseConnectionString(true)}
            >
              Connection String
            </Button>
          </Space>
        </div>

        {useConnectionString ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 4, fontSize: 12, fontWeight: 500 }}>
                Connection String *
              </label>
              <Input.TextArea
                style={{ borderRadius: 0 }}
                placeholder="DefaultEndpointsProtocol=https;AccountName=...;AccountKey=...;EndpointSuffix=core.windows.net"
                value={connectionString}
                onChange={(e) => setConnectionString(e.target.value)}
                rows={4}
              />
              <div style={{ fontSize: 11, color: '#8c8c8c', marginTop: 4 }}>
                Enter your Azure Key Vault connection string
              </div>
            </div>

            <Button
              type="primary"
              onClick={handleConnect}
              block
              loading={loading}
              icon={<LinkOutlined />}
              style={{ marginTop: 8, borderRadius: 0 }}
            >
              Connect to Vault
            </Button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 4, fontSize: 12, fontWeight: 500 }}>
                Vault Name *
              </label>
              <Input
                style={{ borderRadius: 0 }}
                placeholder="my-keyvault"
                value={vaultName}
                onChange={(e) => setVaultName(e.target.value)}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: 4, fontSize: 12, fontWeight: 500 }}>
                Tenant ID *
              </label>
              <Input
                style={{ borderRadius: 0 }}
                placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                value={tenantId}
                onChange={(e) => setTenantId(e.target.value)}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: 4, fontSize: 12, fontWeight: 500 }}>
                Client ID *
              </label>
              <Input
                style={{ borderRadius: 0 }}
                placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: 4, fontSize: 12, fontWeight: 500 }}>
                Client Secret *
              </label>
              <Input.Password
                style={{ borderRadius: 0 }}
                placeholder="Enter your client secret"
                value={clientSecret}
                onChange={(e) => setClientSecret(e.target.value)}
              />
            </div>

            <Button
              type="primary"
              onClick={handleConnect}
              block
              loading={loading}
              icon={<LinkOutlined />}
              style={{ marginTop: 8, borderRadius: 0 }}
            >
              Connect to Vault
            </Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <Alert
        message="Connected to Azure Key Vault"
        description="Select secrets to import into your environment"
        type="success"
        showIcon
        style={{ marginBottom: 16 }}
        action={
          <Button size="small" onClick={handleDisconnect}>
            Disconnect
          </Button>
        }
      />

      <PreviewTable
        data={parsedData}
        selectedItems={selectedItems}
        setSelectedItems={setSelectedItems}
        source="Azure Key Vault"
      />
    </div>
  );
}

// Preview Table Component
function PreviewTable({ data, selectedItems, setSelectedItems, fileType, source }) {
  const columns = [
    {
      title: 'Select',
      key: 'select',
      width: 60,
      render: (_, record, index) => (
        <input
          type="checkbox"
          checked={selectedItems.includes(index)}
          onChange={(e) => {
            if (e.target.checked) {
              setSelectedItems([...selectedItems, index]);
            } else {
              setSelectedItems(selectedItems.filter(i => i !== index));
            }
          }}
        />
      )
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (type) => (
        <Tag color={type === 'password' ? 'red' : type === 'hostport' ? 'blue' : 'green'}>
          {type === 'hostport' ? 'Host' : type}
        </Tag>
      )
    },
    {
      title: 'Key',
      dataIndex: 'key',
      key: 'key',
      render: (text) => (
        <code style={{
          background: '#f5f5f5',
          padding: '2px 6px',
          borderRadius: 3,
          fontFamily: 'Monaco, monospace',
          fontSize: 11
        }}>
          {text}
        </code>
      )
    },
    {
      title: 'Value',
      dataIndex: 'value',
      key: 'value',
      render: (text, record) => {
        if (record.type === 'password') {
          return (
            <code style={{
              background: '#f5f5f5',
              padding: '2px 6px',
              borderRadius: 3,
              fontFamily: 'Monaco, monospace',
              fontSize: 11,
              letterSpacing: 2
            }}>
              {'•'.repeat(Math.min(text.length, 12))}
            </code>
          );
        }
        return (
          <code style={{
            background: '#f5f5f5',
            padding: '2px 6px',
            borderRadius: 3,
            fontFamily: 'Monaco, monospace',
            fontSize: 11
          }}>
            {text.length > 30 ? text.substring(0, 30) + '...' : text}
          </code>
        );
      }
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      render: (text) => <span style={{ fontSize: 11, color: '#8c8c8c' }}>{text || '-'}</span>
    }
  ];

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedItems(data.map((_, index) => index));
    } else {
      setSelectedItems([]);
    }
  };

  return (
    <div>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
        padding: '8px 12px',
        background: '#fafafa',
        borderRadius: 4
      }}>
        <Space>
          <input
            type="checkbox"
            checked={selectedItems.length === data.length && data.length > 0}
            onChange={handleSelectAll}
          />
          <span style={{ fontSize: 12, fontWeight: 500 }}>
            Select All ({selectedItems.length}/{data.length})
          </span>
        </Space>
        {source && (
          <Tag color="blue" icon={<CheckCircleOutlined />}>
            {source}
          </Tag>
        )}
        {fileType && (
          <Tag color="green">{fileType.toUpperCase()}</Tag>
        )}
      </div>

      <Table
        dataSource={data}
        columns={columns}
        rowKey={(record, index) => index}
        pagination={false}
        size="small"
        scroll={{ y: 300 }}
      />
    </div>
  );
}