import React, { useState, useEffect } from 'react';
import {
  Typography,
  Dropdown,
  Collapse,
  Button,
  message,
  Tooltip
} from 'antd';
import {
  DatabaseOutlined,
  NodeIndexOutlined,
  FileTextOutlined,
  SwapOutlined,
  BranchesOutlined,
  MoreOutlined,
  EditOutlined,
  DeleteOutlined,
  RightOutlined,
  DownOutlined,
  LoadingOutlined,
  PlusOutlined,
  ReloadOutlined,
  ShareAltOutlined,
  DashboardOutlined,
  AppstoreOutlined,
  BarsOutlined,
  TableOutlined,
  ThunderboltOutlined
} from '@ant-design/icons';
import ComponentListItem from './ComponentListItem';
import {
  MySQLIcon,
  PostgreIcon,
  MongoDBIcon,
  SQLServerIcon,
  OracleIcon,
  RedisIcon,
  ElasticIcon,
  S3Icon,
  AzureIcon,
  GCSIcon,
  CassandraIcon
} from './Resources/ResourceIcons';


const { Text } = Typography;
const { Panel } = Collapse;

// ============================================================================
// STYLES
// ============================================================================
const styles = {
  sidebar: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    background: '#fff',
    height: '100%',
    overflow: 'hidden'
  },
  listItem: {
    padding: '2px 10px',
    cursor: 'pointer',
    transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottom: '1px solid #f0f0f0',
    minHeight: '28px',
    height: '28px',
    borderLeft: '2px solid transparent'
  },
  listItemSelected: {
    background: 'linear-gradient(90deg, #e6f7ff 0%, #f0f9ff 100%)',
    borderLeft: '2px solid #1890ff',
    fontWeight: 500
  }
};

// ============================================================================
// RESOURCE TYPE ICONS
// ============================================================================
const getResourceIcon = (type) => {
  const iconMap = {
    'MySQL': <MySQLIcon style={{ fontSize: 14 }} />,
    'PostgreSQL': <PostgreIcon style={{ fontSize: 14 }} />,
    'MongoDB': <MongoDBIcon style={{ fontSize: 14 }} />,
    'SQL Server': <SQLServerIcon style={{ fontSize: 14 }} />,
    'Oracle': <OracleIcon style={{ fontSize: 14 }} />,
    'Redis': <RedisIcon style={{ fontSize: 14 }} />,
    'Elasticsearch': <ElasticIcon style={{ fontSize: 14 }} />,
    'S3': <S3Icon style={{ fontSize: 14 }} />,
    'Azure Blob': <AzureIcon style={{ fontSize: 14 }} />,
    'GCS': <GCSIcon style={{ fontSize: 14 }} />,
    'Cassandra': <CassandraIcon style={{ fontSize: 14 }} />,
    'default': <DatabaseOutlined style={{ color: '#1890ff', fontSize: 14 }} />
  };
  return iconMap[type] || iconMap['default'];
};

// SECTION ICON MAPPING
// ============================================================================
const getSectionIcon = (itemType) => {
  const iconMap = {
    'RESOURCES': <DatabaseOutlined style={{ fontSize: 15, color: '#722ed1' }} />, // Purple
    'DATAFLOWS': <span className="material-symbols-outlined" style={{ fontSize: 17, color: '#3574f0' }}>linked_services</span>, // Blue
    'MAPPINGS': <span className="material-symbols-outlined" style={{ fontSize: 17, color: '#b44d4b' }}>swap_horiz</span>, // Red
    'DATATABLES': <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
      <TableOutlined style={{ fontSize: 15, color: '#13c2c2' }} />
      <span style={{
        position: 'absolute',
        top: -4,
        right: -6,
        fontSize: 10,
        color: '#722ed1',
        background: '#f9f0ff',
        borderRadius: '50%',
        padding: '1px'
      }}>
        <ThunderboltOutlined />
      </span>
    </span>
  };
  // Return specific icon if exists, otherwise return a default icon
  return iconMap[itemType] || <DatabaseOutlined style={{ fontSize: 12, color: '#8c8c8c' }} />;
};

const getSectionDisplayName = (itemType, originalName) => {
  // Just return the original name from the backend
  return originalName;
};

const getItemIcon = (itemType, itemData) => {
  // For resources, use specific database icons
  if (itemType === 'RESOURCES' && itemData?.type) {
    return getResourceIcon(itemData.type);
  }

  // For other types, use generic icons0000F5
  const iconMap = {
    'RESOURCES': <DatabaseOutlined style={{ fontSize: 11, color: '#1890ff' }} />,
    'DATAFLOWS': <span className="material-symbols-outlined" style={{ fontSize: 17, color: '#3574f0' }}>linked_services</span>,
    'MAPPINGS': <span className="material-symbols-outlined" style={{ fontSize: 17, color: '#b44d4b' }}>swap_horiz</span>,
    'DATATABLES': <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
      <TableOutlined style={{ fontSize: 13, color: '#13c2c2' }} />
      <span style={{
        position: 'absolute',
        top: -4,
        right: -6,
        fontSize: 10,
        color: '#722ed1',
        background: '#f9f0ff',
        borderRadius: '50%',
        padding: '1px'
      }}>
        <ThunderboltOutlined />
      </span>
    </span>
  };
  return iconMap[itemType] || <DatabaseOutlined style={{ fontSize: 11 }} />;
};

// ============================================================================

// ============================================================================
// MAIN APPLICATION SIDEBAR COMPONENT
// ============================================================================
const ApplicationSidebar = ({
  application,
  selectedItem,
  onResourceClick,
  onResourceEdit,
  onResourceDelete,
  onResourceAdd,
  onDataflowClick,
  onDataflowEdit,
  onDataflowDelete,
  onDataflowAdd,
  onMappingClick,
  onMappingEdit,
  onMappingDelete,
  onMappingAdd,
  onSectionExpand,
  loading, // New prop for loading state
  loadingSection, // New prop for section-specific loading
  onDataTableClick, // DataTable item click
  onDataTableEdit, // DataTable item edit
  onDataTableDelete, // DataTable item delete
  onDataTableAdd // DataTable add new
}) => {
  const [activeKeys, setActiveKeys] = useState([]);
  const [addingSection, setAddingSection] = useState(null);
  const [hoveredSection, setHoveredSection] = useState(null);
  const [resourceViewMode, setResourceViewMode] = useState('list');
  const [hasInitialized, setHasInitialized] = useState(false);
  const [draftedIds, setDraftedIds] = useState(new Set());

  // Auto-expand all sections and load data on initial load
  useEffect(() => {
    if (application?.children && application.children.length > 0 && !hasInitialized) {
      const allKeys = application.children
        .filter(child => child.itemType)
        .map(child => child.itemType);

      setActiveKeys(allKeys);
      setHasInitialized(true);

      // Trigger data loading for all sections
      allKeys.forEach(key => {
        const section = application.children.find(s => s.itemType === key);
        if (section && (!section.children || section.children.length === 0) && onSectionExpand) {
          onSectionExpand(application.id, key);
        }
      });
    }
  }, [application, hasInitialized, onSectionExpand]);

  // Check for drafts and listen for updates
  useEffect(() => {
    const checkDrafts = () => {
      const drafts = new Set();
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('mapping_draft_')) {
          const id = key.replace('mapping_draft_', '');
          if (id !== 'new') {
            drafts.add(id);
          }
        }
      }
      setDraftedIds(drafts);
    };

    checkDrafts();

    const handleDraftUpdate = (e) => {
      const { mappingId, hasDraft } = e.detail;
      setDraftedIds(prev => {
        const newSet = new Set(prev);
        if (hasDraft) {
          newSet.add(String(mappingId));
        } else {
          newSet.delete(String(mappingId));
        }
        return newSet;
      });
    };

    window.addEventListener('mapping-draft-updated', handleDraftUpdate);
    return () => window.removeEventListener('mapping-draft-updated', handleDraftUpdate);
  }, []);

  if (!application) {
    return null;
  }

  // Show loading state while fetching (only for full sidebar reload, not section expand)
  if (loading) {
    return (
      <div style={styles.sidebar}>
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100%',
          flexDirection: 'column',
          gap: 12
        }}>
          <LoadingOutlined style={{ fontSize: 24, color: '#1890ff' }} spin />
          <Text type="secondary" style={{ fontSize: 12 }}>Loading...</Text>
        </div>
      </div>
    );
  }

  if (!application.children) {
    return null;
  }

  // Map of itemType to handlers
  const handlerMap = {
    'RESOURCES': {
      onClick: onResourceClick,
      onEdit: onResourceEdit,
      onDelete: onResourceDelete,
      onAdd: onResourceAdd,
      type: 'resource'
    },
    'DATAFLOWS': {
      onClick: onDataflowClick,
      onEdit: onDataflowEdit,
      onDelete: onDataflowDelete,
      onAdd: onDataflowAdd,
      type: 'dataflow'
    },
    'MAPPINGS': {
      onClick: onMappingClick,
      onEdit: onMappingEdit,
      onDelete: onMappingDelete,
      onAdd: onMappingAdd,
      type: 'mapping'
    },
    'DATATABLES': {
      onClick: onDataTableClick,
      onEdit: onDataTableEdit,
      onDelete: onDataTableDelete,
      onAdd: onDataTableAdd,
      type: 'datatable'
    }
  };

  // Get all children that have a valid itemType
  const sections = (application.children || [])
    .filter(child => child.itemType)
    .map(section => ({
      ...section,
      items: section.children || []
    }));

  const handleCollapseChange = (keys) => {
    setActiveKeys(keys);

    // Find newly opened sections
    const newKeys = keys.filter(key => !activeKeys.includes(key));

    // If a section is being opened and has no children, make the API call
    newKeys.forEach(key => {
      // Key is now the itemType directly
      const section = sections.find(s => s.itemType === key);

      if (section && (!section.items || section.items.length === 0) && onSectionExpand) {
        onSectionExpand(application.id, section.itemType);
      }
    });
  };

  const handleAddClick = async (e, sectionType, onAdd) => {
    e.stopPropagation();
    if (!onAdd) return;

    setAddingSection(sectionType);
    try {
      await onAdd();
    } finally {
      setAddingSection(null);
    }
  };

  return (
    <div style={styles.sidebar}>
      {/* Header with Create Button */}
      <div style={{
        padding: '8px 12px',
        borderBottom: '1px solid #f0f0f0',
        background: '#fafafa',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        minHeight: '40px'
      }}>
        <Text strong style={{ fontSize: 12 }}>
          Components
        </Text>
        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          <Button
            type="text"
            size="small"
            icon={<span className="material-symbols-outlined" style={{ fontSize: 14 }}>expand_all</span>}
            onClick={() => {
              // Expand all sections
              const allKeys = sections.map(s => s.itemType);
              setActiveKeys(allKeys);

              // Trigger API calls for sections that don't have data
              sections.forEach(section => {
                if ((!section.items || section.items.length === 0) && onSectionExpand) {
                  onSectionExpand(application.id, section.itemType);
                }
              });
            }}
            style={{ fontSize: 14, padding: '4px 8px' }}
            title="Expand All"
          />
          <Button
            type="text"
            size="small"
            icon={<span className="material-symbols-outlined" style={{ fontSize: 14 }}>collapse_all</span>}
            onClick={() => setActiveKeys([])}
            style={{ fontSize: 14, padding: '4px 8px' }}
            title="Collapse All"
          />
          <Dropdown
            menu={{
              items: [
                {
                  key: 'storage',
                  icon: <DatabaseOutlined style={{ color: '#722ed1' }} />,
                  label: 'Storage Center',
                  //     onClick: onStorageAdd
                },
                {
                  key: 'api',
                  icon: <NodeIndexOutlined style={{ color: '#13c2c2' }} />,
                  label: 'API Endpoint',
                  //        onClick: onAPIAdd
                },
                {
                  key: 'scheduler',
                  icon: <FileTextOutlined style={{ color: '#fa8c16' }} />,
                  label: 'Global Scheduler',
                  //         onClick: onSchedulerAdd
                },
                {
                  key: 'notification',
                  icon: <FileTextOutlined style={{ color: '#eb2f96' }} />,
                  label: 'Notification',
                  //      onClick: onNotificationAdd
                }
              ]
            }}
            trigger={['click']}
            placement="bottomRight"
          >
            <Button
              type="text"
              size="small"
              icon={<PlusOutlined />}
              style={{ fontSize: 14, padding: '4px 8px' }}
            />
          </Dropdown>
        </div>
      </div>

      <style>
        {`
                    .compact-collapse > .ant-collapse-item > .ant-collapse-header {
                        padding: 2px 8px !important;
                        height: 32px !important;
                        min-height: 32px !important;
                        line-height: 32px !important;
                        display: flex !important;
                        align-items: center !important;
                        transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
                        border-radius: 4px;
                        margin: 1px 4px;
                    }
                    .compact-collapse > .ant-collapse-item > .ant-collapse-header:hover {
                        background: linear-gradient(90deg, #fafafa 0%, #f5f5f5 100%);
                    }
                    .compact-collapse .ant-collapse-content-box {
                        padding: 0 !important;
                    }
                    .compact-collapse > .ant-collapse-item {
                        border-bottom: none;
                    }
                    .compact-collapse > .ant-collapse-item > .ant-collapse-header .ant-collapse-expand-icon {
                        height: 38px !important;
                        display: flex !important;
                        align-items: center !important;
                        padding-right: 8px !important;
                        transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
                    }
                    .compact-collapse > .ant-collapse-item-active > .ant-collapse-header .ant-collapse-expand-icon {
                        transform: rotate(0deg);
                    }
                `}
      </style>

      {/* Scrollable Content Area */}
      <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        <div
          style={{
            padding: '8px 16px',
            borderBottom: '1px solid #f0f0f0',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: (!selectedItem || selectedItem.type === 'overview') ? '#1890ff' : '#595959',
            backgroundColor: (!selectedItem || selectedItem.type === 'overview') ? '#e6f7ff' : 'transparent',
            borderRight: (!selectedItem || selectedItem.type === 'overview') ? '3px solid #1890ff' : 'none',
            transition: 'all 0.3s'
          }}
          onClick={() => onResourceClick({ type: 'overview' })}
          onMouseEnter={(e) => {
            if (selectedItem && selectedItem.type !== 'overview') {
              e.currentTarget.style.backgroundColor = '#f5f5f5';
              e.currentTarget.style.color = '#1890ff';
            }
          }}
          onMouseLeave={(e) => {
            if (selectedItem && selectedItem.type !== 'overview') {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = '#595959';
            }
          }}
        >
          <DashboardOutlined />
          <span style={{ fontSize: '13px', fontWeight: 500 }}>Overview</span>
        </div>



        <Collapse
          className="compact-collapse"
          activeKey={activeKeys}
          onChange={handleCollapseChange}
          ghost
          expandIconPosition="start"
          expandIcon={({ isActive }) =>
            isActive ?
              <DownOutlined style={{ fontSize: 10, color: '#8c8c8c' }} /> :
              <RightOutlined style={{ fontSize: 10, color: '#8c8c8c' }} />
          }
        >
          {sections.map((section, index) => {
            // Get handlers for known types, or use defaults for custom types
            const handlers = handlerMap[section.itemType] || {
              onClick: onResourceClick,
              onEdit: onResourceEdit,
              onDelete: onResourceDelete,
              onAdd: null,
              type: 'custom'
            };
            const items = section.items;
            const isSectionLoading = loadingSection === section.itemType || addingSection === section.itemType;

            // Menu items for the section header
            const menuItems = [
              ...(handlers.onAdd ? [{
                key: 'create',
                icon: <PlusOutlined />,
                label: `Create ${getSectionDisplayName(section.itemType, section.name).slice(0, -1)}`,
                onClick: (e) => {
                  e.domEvent.stopPropagation();
                  handleAddClick(e.domEvent, section.itemType, handlers.onAdd);
                }
              }] : []),
              {
                key: 'refresh',
                icon: <ReloadOutlined />,
                label: 'Refresh',
                onClick: (e) => {
                  e.domEvent.stopPropagation();
                  if (onSectionExpand) onSectionExpand(application.id, section.itemType);
                }
              },
              {
                key: 'delete',
                icon: <DeleteOutlined />,
                label: 'Delete Section',
                danger: true,
                disabled: section.deletable !== true, // Disable if not deletable
                onClick: (e) => {
                  e.domEvent.stopPropagation();
                  if (section.deletable === true && handlers.onDelete && section.id) {
                    handlers.onDelete(section.id);
                  }
                }
              }
            ];

            return (
              <Panel
                key={section.itemType}
                header={
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8
                  }}>

                    <Text strong style={{ fontSize: 13, color: '#262626', letterSpacing: '-0.01em' }}>
                      {getSectionDisplayName(section.itemType, section.name)}
                    </Text>
                    {isSectionLoading && <LoadingOutlined style={{ fontSize: 13, color: '#1890ff', marginLeft: 4 }} spin />}
                  </div>
                }
                extra={
                  hoveredSection === section.itemType ? (
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      {section.itemType === 'RESOURCES' && (
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            marginRight: 8,
                            backgroundColor: '#f5f5f5',
                            borderRadius: 4,
                            padding: 2
                          }}
                          onClick={e => e.stopPropagation()}
                        >
                          <Tooltip title="List View">
                            <div
                              onClick={(e) => { e.stopPropagation(); setResourceViewMode('list'); }}
                              style={{
                                padding: '2px 6px',
                                cursor: 'pointer',
                                borderRadius: 3,
                                backgroundColor: resourceViewMode === 'list' ? '#fff' : 'transparent',
                                boxShadow: resourceViewMode === 'list' ? '0 1px 2px rgba(0,0,0,0.1)' : 'none',
                                display: 'flex',
                                alignItems: 'center'
                              }}
                            >
                              <BarsOutlined style={{ fontSize: 12, color: resourceViewMode === 'list' ? '#1890ff' : '#8c8c8c' }} />
                            </div>
                          </Tooltip>
                          <Tooltip title="Grid View">
                            <div
                              onClick={(e) => { e.stopPropagation(); setResourceViewMode('grid'); }}
                              style={{
                                padding: '2px 6px',
                                cursor: 'pointer',
                                borderRadius: 3,
                                backgroundColor: resourceViewMode === 'grid' ? '#fff' : 'transparent',
                                boxShadow: resourceViewMode === 'grid' ? '0 1px 2px rgba(0,0,0,0.1)' : 'none',
                                display: 'flex',
                                alignItems: 'center'
                              }}
                            >
                              <AppstoreOutlined style={{ fontSize: 12, color: resourceViewMode === 'grid' ? '#1890ff' : '#8c8c8c' }} />
                            </div>
                          </Tooltip>
                        </div>
                      )}
                      <Dropdown menu={{ items: menuItems }} trigger={['click']}>
                        <div
                          onClick={(e) => e.stopPropagation()}
                          style={{
                            padding: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            cursor: 'pointer',
                            borderRadius: '4px'
                          }}
                        >
                          <MoreOutlined style={{ fontSize: 16, color: '#8c8c8c' }} />
                        </div>
                      </Dropdown>
                    </div>
                  ) : null
                }
                style={{ borderBottom: '1px solid #f0f0f0' }}
                onMouseEnter={() => setHoveredSection(section.itemType)}
                onMouseLeave={() => setHoveredSection(null)}
              >
                {isSectionLoading ? (
                  <div style={{ padding: '40px 16px', textAlign: 'center', minHeight: '120px' }}>
                    <LoadingOutlined style={{ fontSize: 20, color: '#1890ff', marginBottom: 8 }} spin />
                    <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>
                      Loading {getSectionDisplayName(section.itemType, section.name).toLowerCase()}...
                    </Text>
                  </div>
                ) : (
                  <>
                    {section.itemType === 'RESOURCES' && resourceViewMode === 'grid' ? (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', padding: '12px' }}>
                        {items.map(item => (
                          <Tooltip title={item.resourceName || item.name} key={item.id}>
                            <div
                              onClick={() => handlers.onClick(item)}
                              style={{
                                width: 'calc(33.33% - 6px)',
                                aspectRatio: '1/1',
                                backgroundColor: selectedItem?.item?.id === item.id ? '#e6f7ff' : '#fff',
                                border: selectedItem?.item?.id === item.id ? '1px solid #1890ff' : '1px solid #f0f0f0',
                                borderRadius: '6px',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                padding: '4px'
                              }}
                              onMouseEnter={(e) => {
                                if (selectedItem?.item?.id !== item.id) {
                                  e.currentTarget.style.borderColor = '#1890ff';
                                  e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.05)';
                                }
                              }}
                              onMouseLeave={(e) => {
                                if (selectedItem?.item?.id !== item.id) {
                                  e.currentTarget.style.borderColor = '#f0f0f0';
                                  e.currentTarget.style.boxShadow = 'none';
                                }
                              }}
                            >
                              <div style={{ fontSize: '28px', marginBottom: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                {getItemIcon(section.itemType, item)}
                              </div>
                              <Text
                                ellipsis
                                style={{
                                  fontSize: '10px',
                                  width: '100%',
                                  textAlign: 'center',
                                  color: '#595959',
                                  lineHeight: 1.2
                                }}
                              >
                                {item.resourceName || item.name}
                              </Text>
                            </div>
                          </Tooltip>
                        ))}
                      </div>
                    ) : (
                      <div style={{ minHeight: '60px' }}>
                        {items.map(item => (
                          <ComponentListItem
                            key={item.id}
                            item={item}
                            icon={getItemIcon(section.itemType, item)}
                            indent={24}
                            isSelected={
                              selectedItem?.item?.id === item.id
                            }
                            onClick={() => handlers.onClick(item)}
                            onEdit={handlers.onEdit}
                            onDelete={handlers.onDelete}
                          />
                        ))}
                      </div>
                    )}
                    {items.length === 0 && (
                      <div style={{ padding: '20px 16px', textAlign: 'center', minHeight: '80px' }}>
                        <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 14, color: '#8c8c8c' }}>
                          No {getSectionDisplayName(section.itemType, section.name).toLowerCase()} yet
                        </Text>
                        {handlers.onAdd && (
                          <Text
                            onClick={(e) => handleAddClick(e, section.itemType, handlers.onAdd)}
                            style={{
                              fontSize: 12,
                              color: '#1890ff',
                              cursor: 'pointer',
                              display: 'inline-block',
                              transition: 'all 0.2s',
                              fontWeight: 500
                            }}
                            onMouseEnter={(e) => {
                              e.target.style.textDecoration = 'underline';
                              e.target.style.color = '#40a9ff';
                            }}
                            onMouseLeave={(e) => {
                              e.target.style.textDecoration = 'none';
                              e.target.style.color = '#1890ff';
                            }}
                          >
                            + Add {getSectionDisplayName(section.itemType, section.name).slice(0, -1)}
                          </Text>
                        )}
                      </div>
                    )}
                  </>
                )}
              </Panel>
            );
          })}
        </Collapse>
      </div>
    </div>
  );
};

// Custom comparison function to prevent unnecessary re-renders
const areEqual = (prevProps, nextProps) => {
  // Only re-render if application data, loading states, or handlers change
  // Don't re-render just because selectedItem changed (that only affects styling)
  return (
    prevProps.application?.id === nextProps.application?.id &&
    prevProps.application?.children === nextProps.application?.children &&
    prevProps.loading === nextProps.loading &&
    prevProps.loadingSection === nextProps.loadingSection &&
    prevProps.selectedItem?.item?.id === nextProps.selectedItem?.item?.id // Re-render on selection change
  );
};

export default React.memo(ApplicationSidebar, areEqual);
