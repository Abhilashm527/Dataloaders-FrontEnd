import React, { useState, useEffect } from 'react';
import { Button, Input, Select, Tabs, Table, Space, Tag, Tooltip } from 'antd';
import { 
  SendOutlined,
  PlusOutlined,
  DeleteOutlined,
  CopyOutlined,
  SaveOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  DownOutlined,
  FolderOutlined,
  FolderOpenOutlined,
  FolderAddOutlined,
  EditOutlined
} from '@ant-design/icons';

const { TextArea } = Input;

export default function RequestWindow({ request, onSave }) {
  const [method, setMethod] = useState('GET');
  const [url, setUrl] = useState('');
  const [params, setParams] = useState([]);
  const [headers, setHeaders] = useState([
    { key: '1', headerKey: 'Content-Type', value: 'application/json', enabled: true },
  ]);
  const [body, setBody] = useState('');
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('params');
  const [requestName, setRequestName] = useState('Untitled Request');
  const [isEditingName, setIsEditingName] = useState(false);

  const methodColors = {
    GET: '#52c41a',
    POST: '#faad14',
    PUT: '#1890ff',
    DELETE: '#ff4d4f',
    PATCH: '#722ed1'
  };

  useEffect(() => {
    if (request) {
      setMethod(request.folderMeta?.method || 'GET');
      setUrl(request.folderMeta?.url || '');
      setBody(request.folderMeta?.body || '');
      setRequestName(request.name || 'Untitled Request');
      
      if (request.isTemporary && !url) {
        setTimeout(() => {
          const urlInput = document.querySelector('input[placeholder="Enter request URL"]');
          if (urlInput) urlInput.focus();
        }, 100);
      }
    }
  }, [request]);

  const handleSave = () => {
    if (onSave) {
      onSave({ 
        ...request,
        name: requestName,
        folderMeta: { 
          method, 
          url, 
          body 
        }
      });
    }
  };

  const handleSend = async () => {
    if (!url.trim()) {
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setResponse({
        status: 200,
        statusText: 'OK',
        time: 245,
        size: '1.2 KB',
        data: JSON.stringify({
          status: "success",
          data: [
            {
              id: 1,
              name: "John Doe",
              email: "john@example.com"
            },
            {
              id: 2,
              name: "Jane Smith",
              email: "jane@example.com"
            }
          ]
        }, null, 2)
      });
      setLoading(false);
    }, 1000);
  };

  const addParam = () => {
    setParams([...params, { 
      key: Date.now().toString(), 
      paramKey: '', 
      value: '', 
      description: '', 
      enabled: true 
    }]);
  };

  const addHeader = () => {
    setHeaders([...headers, { 
      key: Date.now().toString(), 
      headerKey: '', 
      value: '', 
      description: '', 
      enabled: true 
    }]);
  };

  const deleteParam = (key) => {
    setParams(params.filter(p => p.key !== key));
  };

  const deleteHeader = (key) => {
    setHeaders(headers.filter(h => h.key !== key));
  };

  const copyResponse = () => {
    if (response?.data) {
      navigator.clipboard.writeText(response.data);
    }
  };

  const paramColumns = [
    {
      title: '',
      dataIndex: 'enabled',
      key: 'enabled',
      width: 40,
      render: (enabled) => (
        <input 
          type="checkbox" 
          checked={enabled} 
          onChange={() => {}}
          style={{ cursor: 'pointer' }}
        />
      ),
    },
    {
      title: 'Key',
      dataIndex: 'paramKey',
      key: 'paramKey',
      width: '30%',
      render: (text) => (
        <Input 
          placeholder="Key" 
          defaultValue={text} 
          size="small"
          style={{ fontSize: 13 }}
        />
      ),
    },
    {
      title: 'Value',
      dataIndex: 'value',
      key: 'value',
      width: '30%',
      render: (text) => (
        <Input 
          placeholder="Value" 
          defaultValue={text} 
          size="small"
          style={{ fontSize: 13 }}
        />
      ),
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      render: (text) => (
        <Input 
          placeholder="Description" 
          defaultValue={text} 
          size="small"
          style={{ fontSize: 13 }}
        />
      ),
    },
    {
      title: '',
      key: 'action',
      width: 50,
      render: (_, record) => (
        <Button 
          type="text" 
          size="small" 
          danger
          icon={<DeleteOutlined />}
          onClick={() => deleteParam(record.key)}
        />
      ),
    },
  ];

  const headerColumns = [
    {
      title: '',
      dataIndex: 'enabled',
      key: 'enabled',
      width: 40,
      render: (enabled) => (
        <input 
          type="checkbox" 
          checked={enabled} 
          onChange={() => {}}
          style={{ cursor: 'pointer' }}
        />
      ),
    },
    {
      title: 'Key',
      dataIndex: 'headerKey',
      key: 'headerKey',
      width: '30%',
      render: (text) => (
        <Input 
          placeholder="Key" 
          defaultValue={text} 
          size="small"
          style={{ fontSize: 13 }}
        />
      ),
    },
    {
      title: 'Value',
      dataIndex: 'value',
      key: 'value',
      width: '30%',
      render: (text) => (
        <Input 
          placeholder="Value" 
          defaultValue={text} 
          size="small"
          style={{ fontSize: 13 }}
        />
      ),
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      render: (text) => (
        <Input 
          placeholder="Description" 
          defaultValue={text} 
          size="small"
          style={{ fontSize: 13 }}
        />
      ),
    },
    {
      title: '',
      key: 'action',
      width: 50,
      render: (_, record) => (
        <Button 
          type="text" 
          size="small" 
          danger
          icon={<DeleteOutlined />}
          onClick={() => deleteHeader(record.key)}
        />
      ),
    },
  ];

  if (!request) {
    return (
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        background: '#fafafa',
        color: '#6b7280'
      }}>
        <SendOutlined style={{ fontSize: 80, color: '#d1d5db', marginBottom: 24 }} />
        <h3 style={{ fontSize: 18, fontWeight: 600, color: '#374151', marginBottom: 8 }}>
          Select a request to get started
        </h3>
        <p style={{ fontSize: 14, color: '#9ca3af' }}>
          Choose a request from the sidebar or create a new one
        </p>
      </div>
    );
  }

  // If it's a folder, show folder info
  if (request.isFolder || request.type === 'folder' || request.itemType === 'FOLDER') {
    const childCount = request.children?.length || 0;
    const requestCount = request.children?.filter(c => c.type === 'request' || c.itemType === 'REQUEST').length || 0;
    const folderCount = request.children?.filter(c => c.type === 'folder' || c.itemType === 'FOLDER').length || 0;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#fff' }}>
        <div style={{ 
          padding: '8px 16px', 
          borderBottom: '1px solid #f0f0f0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: '#ffffff'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <FolderOutlined style={{ fontSize: 16, color: '#1890ff' }} />
            <span style={{ fontSize: 13, fontWeight: 600, color: '#262626' }}>
              {request.name}
            </span>
          </div>
          <Space size={4}>
            <Button 
              icon={<EditOutlined style={{ fontSize: 13 }} />} 
              size="small"
              style={{ fontSize: 12, height: 26 }}
            >
              Rename
            </Button>
            <Button 
              icon={<DeleteOutlined style={{ fontSize: 13 }} />} 
              size="small"
              danger
              style={{ fontSize: 12, height: 26 }}
            >
              Delete
            </Button>
          </Space>
        </div>

        <div style={{ flex: 1, padding: 24, overflow: 'auto', background: '#fafafa' }}>
          <div style={{ maxWidth: 800 }}>
            {/* Folder Information Card */}
            <div style={{ 
              background: '#fff', 
              border: '1px solid #f0f0f0',
              borderRadius: 8,
              padding: 20,
              marginBottom: 16
            }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, color: '#262626', marginBottom: 16, marginTop: 0 }}>
                Folder Information
              </h3>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                <div style={{ 
                  background: '#fafafa', 
                  padding: 12,
                  borderRadius: 6,
                  border: '1px solid #f0f0f0'
                }}>
                  <div style={{ fontSize: 11, color: '#8c8c8c', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Items</div>
                  <div style={{ fontSize: 24, fontWeight: 600, color: '#262626' }}>{childCount}</div>
                </div>

                <div style={{ 
                  background: '#e6f7ff', 
                  padding: 12,
                  borderRadius: 6,
                  border: '1px solid #91d5ff'
                }}>
                  <div style={{ fontSize: 11, color: '#0050b3', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Requests</div>
                  <div style={{ fontSize: 24, fontWeight: 600, color: '#0050b3' }}>{requestCount}</div>
                </div>

                <div style={{ 
                  background: '#fff7e6', 
                  padding: 12,
                  borderRadius: 6,
                  border: '1px solid #ffd591'
                }}>
                  <div style={{ fontSize: 11, color: '#ad6800', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Subfolders</div>
                  <div style={{ fontSize: 24, fontWeight: 600, color: '#ad6800' }}>{folderCount}</div>
                </div>
              </div>
            </div>

            {/* Test Automation Features */}
            <div style={{ 
              background: '#fff', 
              border: '1px solid #f0f0f0',
              borderRadius: 8,
              padding: 20,
              marginBottom: 16
            }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, color: '#262626', marginBottom: 16, marginTop: 0 }}>
                Test Automation
              </h3>

              <Space direction="vertical" style={{ width: '100%' }} size={12}>
                <Button 
                  type="primary" 
                  icon={<SendOutlined />} 
                  block
                  style={{ height: 36, fontWeight: 500 }}
                >
                  Run All Requests
                </Button>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <Button icon={<ClockCircleOutlined />} style={{ height: 32 }}>
                    Schedule Tests
                  </Button>
                  <Button icon={<CopyOutlined />} style={{ height: 32 }}>
                    Export Collection
                  </Button>
                </div>

                <Button block style={{ height: 32 }}>
                  Generate Documentation
                </Button>
              </Space>
            </div>

            {/* Environment Variables */}
            <div style={{ 
              background: '#fff', 
              border: '1px solid #f0f0f0',
              borderRadius: 8,
              padding: 20,
              marginBottom: 16
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h3 style={{ fontSize: 14, fontWeight: 600, color: '#262626', marginTop: 0, marginBottom: 0 }}>
                  Environment Variables
                </h3>
                <Button type="link" size="small" icon={<PlusOutlined />} style={{ padding: 0, height: 'auto' }}>
                  Add Variable
                </Button>
              </div>

              <div style={{ 
                background: '#fafafa',
                border: '1px solid #f0f0f0',
                borderRadius: 6,
                padding: 12
              }}>
                <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 8 }}>
                  <strong>BASE_URL:</strong> https://api.example.com
                </div>
                <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                  <strong>API_KEY:</strong> ••••••••••••
                </div>
              </div>
            </div>

            {/* Test Results Summary */}
            <div style={{ 
              background: '#fff', 
              border: '1px solid #f0f0f0',
              borderRadius: 8,
              padding: 20,
              marginBottom: 16
            }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, color: '#262626', marginBottom: 16, marginTop: 0 }}>
                Last Test Run
              </h3>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 12 }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 20, fontWeight: 600, color: '#52c41a' }}>12</div>
                  <div style={{ fontSize: 11, color: '#8c8c8c' }}>Passed</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 20, fontWeight: 600, color: '#ff4d4f' }}>2</div>
                  <div style={{ fontSize: 11, color: '#8c8c8c' }}>Failed</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 20, fontWeight: 600, color: '#faad14' }}>1</div>
                  <div style={{ fontSize: 11, color: '#8c8c8c' }}>Skipped</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 20, fontWeight: 600, color: '#1890ff' }}>245ms</div>
                  <div style={{ fontSize: 11, color: '#8c8c8c' }}>Avg Time</div>
                </div>
              </div>

              <div style={{ 
                background: '#fafafa',
                borderRadius: 6,
                padding: 8,
                fontSize: 11,
                color: '#8c8c8c',
                textAlign: 'center'
              }}>
                Last run: 2 hours ago
              </div>
            </div>

            {/* Contents */}
            {request.children && request.children.length > 0 && (
              <div style={{ 
                background: '#fff', 
                border: '1px solid #f0f0f0',
                borderRadius: 8,
                padding: 20
              }}>
                <h3 style={{ fontSize: 14, fontWeight: 600, color: '#262626', marginBottom: 12, marginTop: 0 }}>
                  Contents
                </h3>
                <div style={{ 
                  border: '1px solid #f0f0f0',
                  borderRadius: 6,
                  overflow: 'hidden'
                }}>
                  {request.children.map((child, index) => {
                    const isChildFolder = child.type === 'folder' || child.itemType === 'FOLDER';
                    const childMethod = child.folderMeta?.method || 'GET';
                    
                    return (
                      <div 
                        key={child.id}
                        style={{
                          padding: '10px 12px',
                          borderBottom: index < request.children.length - 1 ? '1px solid #f0f0f0' : 'none',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          background: '#fff',
                          transition: 'background 0.2s',
                          cursor: 'pointer'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = '#fafafa'}
                        onMouseLeave={(e) => e.currentTarget.style.background = '#fff'}
                      >
                        {isChildFolder ? (
                          <FolderOutlined style={{ fontSize: 14, color: '#8c8c8c' }} />
                        ) : (
                          <span style={{ 
                            fontSize: 10,
                            fontWeight: 600,
                            color: methodColors[childMethod],
                            minWidth: 38,
                            textTransform: 'uppercase'
                          }}>
                            {childMethod}
                          </span>
                        )}
                        <span style={{ fontSize: 12, color: '#262626', flex: 1 }}>
                          {child.name}
                        </span>
                        <Button 
                          type="text" 
                          size="small" 
                          icon={<SendOutlined style={{ fontSize: 11 }} />}
                          style={{ height: 20 }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Empty State */}
            {(!request.children || request.children.length === 0) && (
              <div style={{ 
                background: '#fff',
                border: '1px dashed #d9d9d9',
                borderRadius: 8,
                textAlign: 'center',
                padding: 40
              }}>
                <FolderOpenOutlined style={{ fontSize: 48, color: '#d9d9d9', marginBottom: 12 }} />
                <p style={{ fontSize: 13, color: '#8c8c8c', marginBottom: 4 }}>
                  This folder is empty
                </p>
                <p style={{ fontSize: 11, color: '#bfbfbf', marginBottom: 16 }}>
                  Add requests or subfolders to get started
                </p>
                <Space>
                  <Button type="primary" icon={<PlusOutlined />} size="small">
                    Add Request
                  </Button>
                  <Button icon={<FolderAddOutlined />} size="small">
                    Add Subfolder
                  </Button>
                </Space>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#fff' }}>
      <div style={{ 
        padding: '8px 16px', 
        borderBottom: '1px solid #f0f0f0',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: '#ffffff'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {!request?.isTemporary && (
            <span style={{ fontSize: 12, color: '#8c8c8c' }}>Collections /</span>
          )}
          {isEditingName ? (
            <Input
              value={requestName}
              onChange={(e) => setRequestName(e.target.value)}
              onBlur={() => setIsEditingName(false)}
              onPressEnter={() => setIsEditingName(false)}
              autoFocus
              size="small"
              style={{ width: 180, fontSize: 13, fontWeight: 600, height: 24 }}
            />
          ) : (
            <span 
              style={{ fontSize: 13, fontWeight: 600, color: '#262626', cursor: 'pointer' }}
              onDoubleClick={() => setIsEditingName(true)}
            >
              {requestName}
              {request?.isTemporary && (
                <Tag color="orange" style={{ marginLeft: 6, fontSize: 10, padding: '0 6px', lineHeight: '18px' }}>Unsaved</Tag>
              )}
            </span>
          )}
        </div>
        <Space size={4}>
          <Tooltip title="View history">
            <Button icon={<ClockCircleOutlined style={{ fontSize: 13 }} />} size="small" disabled={request?.isTemporary} style={{ fontSize: 12, height: 26 }}>
              History
            </Button>
          </Tooltip>
          <Button 
            icon={<SaveOutlined style={{ fontSize: 13 }} />} 
            size="small" 
            type="primary"
            onClick={handleSave}
            style={{ fontSize: 12, height: 26, fontWeight: 500 }}
          >
            Save
          </Button>
        </Space>
      </div>

      <div style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', background: '#fafafa' }}>
        <Space.Compact style={{ width: '100%' }}>
          <Select 
            value={method}
            onChange={setMethod}
            size="middle"
            style={{ width: 100 }}
            suffixIcon={<DownOutlined style={{ fontSize: 9 }} />}
          >
            {Object.keys(methodColors).map(m => (
              <Select.Option key={m} value={m}>
                <span style={{ 
                  color: methodColors[m], 
                  fontWeight: 600,
                  fontSize: 12
                }}>
                  {m}
                </span>
              </Select.Option>
            ))}
          </Select>
          <Input 
            placeholder="Enter request URL" 
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onPressEnter={handleSend}
            size="middle"
            style={{ flex: 1, fontSize: 12 }}
          />
          <Button 
            type="primary" 
            size="middle" 
            icon={<SendOutlined style={{ fontSize: 12 }} />}
            onClick={handleSend}
            loading={loading}
            disabled={!url.trim()}
            style={{ 
              width: 90,
              fontWeight: 600,
              fontSize: 12
            }}
          >
            Send
          </Button>
        </Space.Compact>
      </div>

      <div style={{ 
        flex: 1, 
        display: 'flex', 
        flexDirection: 'column', 
        overflow: 'hidden',
        background: '#ffffff'
      }}>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          style={{ flex: 1, display: 'flex', flexDirection: 'column' }}
          tabBarStyle={{ 
            paddingLeft: 16, 
            paddingRight: 16,
            marginBottom: 0,
            borderBottom: '1px solid #f0f0f0',
            fontSize: 12
          }}
          items={[
            {
              key: 'params',
              label: (
                <span>
                  Params
                  {params.length > 0 && (
                    <Tag style={{ marginLeft: 6, fontSize: 10 }}>{params.length}</Tag>
                  )}
                </span>
              ),
              children: (
                <div style={{ padding: 16, overflow: 'auto', height: '100%' }}>
                  <div style={{ marginBottom: 8 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#262626' }}>
                      Query Parameters
                    </span>
                  </div>
                  <Table 
                    dataSource={params} 
                    columns={paramColumns}
                    pagination={false}
                    size="small"
                    locale={{ emptyText: 'No query parameters yet' }}
                    style={{ marginBottom: 8, fontSize: 12 }}
                  />
                  <Button 
                    type="link" 
                    size="small" 
                    icon={<PlusOutlined style={{ fontSize: 11 }} />}
                    onClick={addParam}
                    style={{ paddingLeft: 0, fontSize: 12, height: 'auto' }}
                  >
                    Add parameter
                  </Button>
                </div>
              ),
            },
            {
              key: 'authorization',
              label: 'Authorization',
              children: (
                <div style={{ padding: 16 }}>
                  <div style={{ 
                    padding: 20,
                    background: '#fafafa',
                    borderRadius: 6,
                    textAlign: 'center'
                  }}>
                    <p style={{ color: '#8c8c8c', fontSize: 12, marginBottom: 6 }}>
                      This request does not use any authorization
                    </p>
                    <Button type="link" size="small" style={{ fontSize: 11, height: 'auto', padding: 0 }}>Learn more</Button>
                  </div>
                </div>
              ),
            },
            {
              key: 'headers',
              label: (
                <span>
                  Headers
                  {headers.length > 0 && (
                    <Tag style={{ marginLeft: 6, fontSize: 10 }}>{headers.length}</Tag>
                  )}
                </span>
              ),
              children: (
                <div style={{ padding: 16, overflow: 'auto', height: '100%' }}>
                  <Table 
                    dataSource={headers} 
                    columns={headerColumns}
                    pagination={false}
                    size="small"
                    style={{ marginBottom: 8, fontSize: 12 }}
                  />
                  <Button 
                    type="link" 
                    size="small" 
                    icon={<PlusOutlined style={{ fontSize: 11 }} />}
                    onClick={addHeader}
                    style={{ paddingLeft: 0, fontSize: 12, height: 'auto' }}
                  >
                    Add header
                  </Button>
                </div>
              ),
            },
            {
              key: 'body',
              label: 'Body',
              children: (
                <div style={{ 
                  padding: 16, 
                  display: 'flex', 
                  flexDirection: 'column', 
                  height: '100%',
                  overflow: 'auto'
                }}>
                  <Select 
                    defaultValue="json" 
                    style={{ width: 180, marginBottom: 12 }}
                    size="small"
                  >
                    <Select.Option value="none">none</Select.Option>
                    <Select.Option value="json">JSON</Select.Option>
                    <Select.Option value="form">form-data</Select.Option>
                    <Select.Option value="raw">raw</Select.Option>
                    <Select.Option value="xml">XML</Select.Option>
                  </Select>
                  <TextArea 
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder='{\n  "key": "value"\n}'
                    rows={12} 
                    style={{ 
                      fontFamily: 'Monaco, Menlo, "Ubuntu Mono", Consolas, monospace', 
                      fontSize: 12,
                      flex: 1,
                      background: '#fafafa',
                      border: '1px solid #f0f0f0'
                    }}
                  />
                </div>
              ),
            },
            {
              key: 'scripts',
              label: 'Scripts',
              children: (
                <div style={{ padding: 16 }}>
                  <div style={{ 
                    padding: 20,
                    background: '#fafafa',
                    borderRadius: 6,
                    textAlign: 'center'
                  }}>
                    <p style={{ color: '#8c8c8c', fontSize: 12, marginBottom: 6 }}>
                      Write scripts to run before or after your request
                    </p>
                    <Button type="link" size="small" style={{ fontSize: 11, height: 'auto', padding: 0 }}>Learn about scripting</Button>
                  </div>
                </div>
              ),
            },
            {
              key: 'settings',
              label: 'Settings',
              children: (
                <div style={{ padding: 16 }}>
                  <div style={{ 
                    padding: 20,
                    background: '#fafafa',
                    borderRadius: 6,
                    textAlign: 'center'
                  }}>
                    <p style={{ color: '#8c8c8c', fontSize: 12, marginBottom: 0 }}>
                      Configure request-specific settings
                    </p>
                  </div>
                </div>
              ),
            },
          ]}
        />
      </div>

      <div style={{ 
        borderTop: '2px solid #f0f0f0', 
        minHeight: 250,
        maxHeight: '45%',
        display: 'flex',
        flexDirection: 'column',
        background: '#ffffff'
      }}>
        <div style={{ 
          padding: '8px 16px', 
          borderBottom: '1px solid #f0f0f0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: '#fafafa'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 12 }}>
            <span style={{ fontWeight: 600, color: '#262626' }}>Response</span>
            {response && (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ color: '#8c8c8c' }}>Status:</span>
                  {response.status >= 200 && response.status < 300 ? (
                    <CheckCircleOutlined style={{ color: '#52c41a', fontSize: 13 }} />
                  ) : (
                    <CloseCircleOutlined style={{ color: '#ff4d4f', fontSize: 13 }} />
                  )}
                  <span style={{ 
                    color: response.status >= 200 && response.status < 300 ? '#52c41a' : '#ff4d4f',
                    fontWeight: 600,
                    fontSize: 12
                  }}>
                    {response.status} {response.statusText}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ color: '#8c8c8c' }}>Time:</span>
                  <span style={{ fontWeight: 600, color: '#262626' }}>{response.time} ms</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ color: '#8c8c8c' }}>Size:</span>
                  <span style={{ fontWeight: 600, color: '#262626' }}>{response.size}</span>
                </div>
              </>
            )}
          </div>
          {response && (
            <Button 
              size="small" 
              icon={<CopyOutlined style={{ fontSize: 12 }} />}
              onClick={copyResponse}
              style={{ fontSize: 11, height: 24 }}
            >
              Copy
            </Button>
          )}
        </div>
        
        <div style={{ flex: 1, padding: 16, overflow: 'auto' }}>
          {response ? (
            <div style={{ 
              fontFamily: 'Monaco, Menlo, "Ubuntu Mono", Consolas, monospace', 
              fontSize: 12,
              background: '#262626',
              color: '#fafafa',
              padding: 12,
              borderRadius: 4,
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word'
            }}>
              {response.data}
            </div>
          ) : (
            <div style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              justifyContent: 'center',
              height: '100%',
              color: '#bfbfbf'
            }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>⚡</div>
              <p style={{ fontSize: 13, fontWeight: 500, color: '#8c8c8c', marginBottom: 4 }}>
                Hit Send to see the response
              </p>
              <p style={{ fontSize: 11, color: '#bfbfbf', marginBottom: 0 }}>
                Response will appear here once the request completes
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}