import React, { useState } from 'react';
import { Drawer, Form, Input, Button, Tag, Space, Card, Divider, message } from 'antd';
import { CloudOutlined, LinkOutlined } from '@ant-design/icons';

/**
 * AzureKeyVaultDrawer Component
 * 
 * A reusable component for Azure Key Vault integration
 * 
 * @param {boolean} open - Controls whether the drawer is visible
 * @param {function} onClose - Callback when drawer is closed
 * @param {function} onImport - Callback when secrets are imported (receives array of secrets)
 * 
 * Usage:
 * const [azureOpen, setAzureOpen] = useState(false);
 * 
 * const handleImport = (secrets) => {
 *   console.log('Imported secrets:', secrets);
 *   // Handle imported secrets
 * };
 * 
 * <AzureKeyVaultDrawer 
 *   open={azureOpen}
 *   onClose={() => setAzureOpen(false)}
 *   onImport={handleImport}
 * />
 */
const AzureKeyVaultDrawer = ({ open, onClose, onImport }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [vaultSecrets, setVaultSecrets] = useState([]);
  const [selectedSecrets, setSelectedSecrets] = useState([]);
  const [connected, setConnected] = useState(false);

  const handleConnect = async (values) => {
    setLoading(true);
    try {
      // Simulate API call to connect to Azure Key Vault
      // Replace this with your actual backend API call
      // Example: const response = await fetch('/api/azure/connect', { method: 'POST', body: JSON.stringify(values) });
      
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Mock secrets from vault
      // In production, these would come from your backend API
      const mockSecrets = [
        { id: 1, name: 'db-password', value: '••••••••', type: 'password' },
        { id: 2, name: 'api-key', value: '••••••••', type: 'text' },
        { id: 3, name: 'connection-string', value: '••••••••', type: 'text' },
        { id: 4, name: 'jwt-secret', value: '••••••••', type: 'password' },
        { id: 5, name: 'db-user', value: '••••••••', type: 'text' },
        { id: 6, name: 'cache-token', value: '••••••••', type: 'password' }
      ];
      
      setVaultSecrets(mockSecrets);
      setConnected(true);
      message.success('Connected to Azure Key Vault successfully');
    } catch (error) {
      message.error('Failed to connect to Azure Key Vault');
      console.error('Azure connection error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImportSecrets = () => {
    if (selectedSecrets.length === 0) {
      message.warning('Please select at least one secret to import');
      return;
    }

    const secretsToImport = vaultSecrets
      .filter(s => selectedSecrets.includes(s.id))
      .map(s => ({
        key: s.name.toUpperCase().replace(/-/g, '_'),
        value: s.value,
        type: s.type,
        description: `Imported from Azure Key Vault: ${s.name}`,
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
    onClose();
  };

  const toggleSecretSelection = (secretId) => {
    if (selectedSecrets.includes(secretId)) {
      setSelectedSecrets(selectedSecrets.filter(id => id !== secretId));
    } else {
      setSelectedSecrets([...selectedSecrets, secretId]);
    }
  };

  const handleSelectAll = () => {
    if (selectedSecrets.length === vaultSecrets.length) {
      setSelectedSecrets([]);
    } else {
      setSelectedSecrets(vaultSecrets.map(s => s.id));
    }
  };

  return (
    <Drawer
      title={
        <Space>
          <CloudOutlined style={{ fontSize: 18, color: '#0078d4' }} />
          <span>Azure Key Vault Integration</span>
        </Space>
      }
      placement="right"
      onClose={handleClose}
      open={open}
      width={500}
      bodyStyle={{ padding: '16px' }}
    >
      {!connected ? (
        <div>
          <p style={{ color: '#595959', marginBottom: 16 }}>
            Connect to your Azure Key Vault to import secrets and passwords
          </p>
          
          <Form
            form={form}
            layout="vertical"
            onFinish={handleConnect}
            style={{ marginBottom: 16 }}
          >
            <Form.Item
              label="Vault Name"
              name="vaultName"
              rules={[
                { required: true, message: 'Please enter vault name' },
                { pattern: /^[a-zA-Z0-9-]{3,24}$/, message: 'Vault name must be 3-24 characters, alphanumeric and hyphens only' }
              ]}
            >
              <Input 
                placeholder="my-keyvault"
                size="large"
              />
            </Form.Item>

            <Form.Item
              label="Tenant ID"
              name="tenantId"
              rules={[
                { required: true, message: 'Please enter tenant ID' },
                { pattern: /^[a-f0-9-]{36}$/, message: 'Invalid tenant ID format' }
              ]}
            >
              <Input 
                placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                size="large"
              />
            </Form.Item>

            <Form.Item
              label="Client ID"
              name="clientId"
              rules={[
                { required: true, message: 'Please enter client ID' },
                { pattern: /^[a-f0-9-]{36}$/, message: 'Invalid client ID format' }
              ]}
            >
              <Input 
                placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                size="large"
              />
            </Form.Item>

            <Form.Item
              label="Client Secret"
              name="clientSecret"
              rules={[{ required: true, message: 'Please enter client secret' }]}
            >
              <Input.Password 
                placeholder="Enter your client secret"
                size="large"
              />
            </Form.Item>

            <Button 
              type="primary" 
              htmlType="submit" 
              block 
              size="large"
              loading={loading}
              icon={<LinkOutlined />}
            >
              Connect to Vault
            </Button>
          </Form>

          <Divider>Or</Divider>

          <Card size="small" style={{ background: '#f6f8fb' }}>
            <p style={{ fontSize: 12, color: '#8c8c8c', margin: 0 }}>
              💡 Need help? Check our{' '}
              <a href="https://docs.microsoft.com/en-us/azure/key-vault/" target="_blank" rel="noopener noreferrer" style={{ color: '#1677ff' }}>
                Azure Key Vault documentation
              </a>{' '}
              for setup instructions.
            </p>
          </Card>
        </div>
      ) : (
        <div>
          <div style={{ marginBottom: 16, padding: 12, background: '#f6ffed', borderRadius: 4, border: '1px solid #b7eb8f' }}>
            <Space size="small">
              <span style={{ color: '#52c41a', fontWeight: 600 }}>✓ Connected</span>
              <span style={{ fontSize: 12, color: '#8c8c8c' }}>
                Ready to import secrets
              </span>
            </Space>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h4 style={{ margin: 0, fontWeight: 600 }}>Available Secrets</h4>
            <Button 
              type="text" 
              size="small"
              onClick={handleSelectAll}
              style={{ fontSize: 12 }}
            >
              {selectedSecrets.length === vaultSecrets.length ? 'Deselect All' : 'Select All'}
            </Button>
          </div>
          
          <div style={{ border: '1px solid #f0f0f0', borderRadius: 4, maxHeight: 300, overflow: 'auto', marginBottom: 16 }}>
            {vaultSecrets.map((secret, index) => (
              <div
                key={secret.id}
                style={{
                  padding: 12,
                  borderBottom: index < vaultSecrets.length - 1 ? '1px solid #f0f0f0' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  cursor: 'pointer',
                  transition: 'background 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#fafafa'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                onClick={() => toggleSecretSelection(secret.id)}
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
                    <Tag color={secret.type === 'password' ? 'red' : 'blue'} style={{ fontSize: 10 }}>
                      {secret.type}
                    </Tag>
                  </div>
                  <span style={{ fontSize: 11, color: '#8c8c8c' }}>
                    From: Azure Key Vault
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <Button block onClick={() => setConnected(false)}>
              Back
            </Button>
            <Button 
              type="primary" 
              block 
              onClick={handleImportSecrets}
              disabled={selectedSecrets.length === 0}
            >
              Import ({selectedSecrets.length})
            </Button>
          </div>
        </div>
      )}
    </Drawer>
  );
};

export default AzureKeyVaultDrawer;