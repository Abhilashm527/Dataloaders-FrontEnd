import React, { useState, useEffect } from 'react';
import { Button, Input, message, Spin, Dropdown, Menu, Tooltip } from 'antd';
import { 
  PlusOutlined,
  FileOutlined,
  MoreOutlined,
  RightOutlined,
  DownOutlined,
  CaretRightOutlined,
  CaretDownOutlined,
  EditOutlined,
  DeleteOutlined,
  CopyOutlined,
  LoadingOutlined,
  FolderAddOutlined,
  StarOutlined,
  StarFilled,
  PushpinOutlined,
  PushpinFilled,
  FolderOutlined,
  FolderOpenOutlined,
  SearchOutlined
} from '@ant-design/icons';
import folderService from '../services/folderService';

export default function CollectionsPanel({ onSelectRequest }) {
  const [expandedFolders, setExpandedFolders] = useState([]);
  const [selectedKey, setSelectedKey] = useState(null);
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingFolders, setLoadingFolders] = useState({});
  const [draggedItem, setDraggedItem] = useState(null);
  const [inlineEditingId, setInlineEditingId] = useState(null);
  const [inlineEditValue, setInlineEditValue] = useState('');
  const [hoveredItem, setHoveredItem] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [pinnedItems, setPinnedItems] = useState([]);
  const [creatingItem, setCreatingItem] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const methodColors = {
    GET: '#10b981',
    POST: '#f59e0b',
    PUT: '#3b82f6',
    DELETE: '#ef4444',
    PATCH: '#8b5cf6'
  };

  useEffect(() => {
    loadRootFolders();
    const savedFavorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    const savedPins = JSON.parse(localStorage.getItem('pinnedItems') || '[]');
    setFavorites(savedFavorites);
    setPinnedItems(savedPins);
  }, []);

  const loadRootFolders = async () => {
    setLoading(true);
    try {
      const data = await folderService.getRootFolders();
      setCollections(data);
    } catch (error) {
      console.error('Failed to load root folders:', error);
      message.error('Failed to load collections');
    } finally {
      setLoading(false);
    }
  };

  const loadFolderChildren = async (folderId) => {
    setLoadingFolders(prev => ({ ...prev, [folderId]: true }));
    try {
      const folderData = await folderService.getFolderById(folderId);
      updateFolderInTree(collections, folderId, folderData.children || []);
      setCollections([...collections]);
    } catch (error) {
      console.error('Failed to load folder children:', error);
      message.error('Failed to load folder contents');
    } finally {
      setLoadingFolders(prev => ({ ...prev, [folderId]: false }));
    }
  };

  const updateFolderInTree = (items, folderId, children) => {
    for (let item of items) {
      if (item.id === folderId) {
        item.children = children;
        return true;
      }
      if (item.children && item.children.length > 0) {
        if (updateFolderInTree(item.children, folderId, children)) {
          return true;
        }
      }
    }
    return false;
  };

  const toggleFolder = async (folder, e) => {
    e?.stopPropagation();
    const isExpanded = expandedFolders.includes(folder.id);
    
    if (isExpanded) {
      setExpandedFolders(prev => prev.filter(id => id !== folder.id));
    } else {
      setExpandedFolders(prev => [...prev, folder.id]);
      if (!folder.children || folder.children.length === 0) {
        await loadFolderChildren(folder.id);
      }
    }
  };

  const startCreatingItem = (type, parentId = null) => {
    if (type === 'request') {
      // Create a temporary request object and show it immediately
      const tempRequest = {
        id: `temp-${Date.now()}`,
        name: 'Untitled Request',
        type: 'request',
        itemType: 'REQUEST',
        folderMeta: {
          method: 'GET',
          url: '',
          body: ''
        },
        isTemporary: true,
        parentId: parentId
      };
      
      setSelectedKey(tempRequest.id);
      onSelectRequest(tempRequest);
      return;
    }
    
    // For folders, use the inline creation flow
    setCreatingItem({ type, parentId });
    setInlineEditValue('');
    
    if (parentId && !expandedFolders.includes(parentId)) {
      setExpandedFolders(prev => [...prev, parentId]);
    }
  };

  const handleCreateItem = async () => {
    if (!inlineEditValue.trim()) {
      cancelCreatingItem();
      return;
    }

    try {
      if (creatingItem.type === 'folder') {
        await folderService.createFolder(inlineEditValue, creatingItem.parentId);
        message.success('Folder created');
      } else {
        const newRequest = await folderService.createRequest(inlineEditValue, 'GET', creatingItem.parentId);
        message.success('Request created');
        if (newRequest) {
          setSelectedKey(newRequest.id);
          onSelectRequest(newRequest);
        }
      }

      if (creatingItem.parentId) {
        await loadFolderChildren(creatingItem.parentId);
      } else {
        await loadRootFolders();
      }
    } catch (error) {
      console.error('Failed to create item:', error);
      message.error('Failed to create item');
    } finally {
      setCreatingItem(null);
      setInlineEditValue('');
    }
  };

  const cancelCreatingItem = () => {
    setCreatingItem(null);
    setInlineEditValue('');
  };

  const handleDoubleClick = (item, e) => {
    e?.stopPropagation();
    setInlineEditingId(item.id);
    setInlineEditValue(item.name);
  };

  const handleInlineEditSave = async (item) => {
    if (!inlineEditValue.trim()) {
      setInlineEditingId(null);
      return;
    }

    if (inlineEditValue === item.name) {
      setInlineEditingId(null);
      return;
    }

    try {
      const updatedItem = { ...item, name: inlineEditValue };
      await folderService.updateItem(item.id, updatedItem);
      message.success('Renamed successfully');
      await loadRootFolders();
      setInlineEditingId(null);
    } catch (error) {
      console.error('Failed to rename:', error);
      message.error('Failed to rename');
    }
  };

  const handleInlineEditCancel = () => {
    setInlineEditingId(null);
    setInlineEditValue('');
  };

  const toggleFavorite = (item, e) => {
    e?.stopPropagation();
    const newFavorites = favorites.includes(item.id)
      ? favorites.filter(id => id !== item.id)
      : [...favorites, item.id];
    
    setFavorites(newFavorites);
    localStorage.setItem('favorites', JSON.stringify(newFavorites));
  };

  const togglePin = (item, e) => {
    e?.stopPropagation();
    const newPins = pinnedItems.includes(item.id)
      ? pinnedItems.filter(id => id !== item.id)
      : [...pinnedItems, item.id];
    
    setPinnedItems(newPins);
    localStorage.setItem('pinnedItems', JSON.stringify(newPins));
  };

  const handleDelete = async (item, e) => {
    e?.stopPropagation();
    try {
      await folderService.deleteItem(item.id);
      message.success('Deleted successfully');
      await loadRootFolders();
    } catch (error) {
      console.error('Failed to delete item:', error);
      message.error('Failed to delete');
    }
  };

  const handleRequestClick = (request, e) => {
    e?.stopPropagation();
    setSelectedKey(request.id);
    onSelectRequest(request);
  };

  const handleFolderClick = (folder, e) => {
    e?.stopPropagation();
    // Show folder info in the request window
    setSelectedKey(folder.id);
    onSelectRequest({
      ...folder,
      isFolder: true,
      type: 'folder'
    });
  };

  const handleDragStart = (e, item) => {
    setDraggedItem(item);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = async (e, targetFolder) => {
    e.preventDefault();
    e.stopPropagation();

    if (!draggedItem || draggedItem.id === targetFolder.id) {
      setDraggedItem(null);
      return;
    }

    try {
      await folderService.moveItem(draggedItem.id, targetFolder.id, draggedItem);
      message.success(`Moved to "${targetFolder.name}"`);
      await loadRootFolders();
    } catch (error) {
      console.error('Failed to move item:', error);
      message.error('Failed to move item');
    } finally {
      setDraggedItem(null);
    }
  };

  const getContextMenu = (item) => {
    const isFolder = item.type === 'folder' || item.itemType === 'FOLDER';
    const isFavorite = favorites.includes(item.id);
    const isPinned = pinnedItems.includes(item.id);
    
    return (
      <Menu>
        {isFolder && (
          <>
            <Menu.Item 
              key="addSubfolder" 
              icon={<FolderAddOutlined />}
              onClick={() => startCreatingItem('folder', item.id)}
            >
              Add Subfolder
            </Menu.Item>
            <Menu.Item 
              key="addRequest" 
              icon={<FileOutlined />}
              onClick={() => startCreatingItem('request', item.id)}
            >
              Add Request
            </Menu.Item>
            <Menu.Divider />
          </>
        )}
        
        <Menu.Item 
          key="favorite" 
          icon={isFavorite ? <StarFilled style={{ color: '#f59e0b' }} /> : <StarOutlined />}
          onClick={() => toggleFavorite(item)}
        >
          {isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
        </Menu.Item>
        
        <Menu.Item 
          key="pin" 
          icon={isPinned ? <PushpinFilled style={{ color: '#3b82f6' }} /> : <PushpinOutlined />}
          onClick={() => togglePin(item)}
        >
          {isPinned ? 'Unpin' : 'Pin'}
        </Menu.Item>
        
        <Menu.Divider />
        
        <Menu.Item 
          key="rename" 
          icon={<EditOutlined />}
          onClick={() => handleDoubleClick(item)}
        >
          Rename
        </Menu.Item>
        
        <Menu.Item key="duplicate" icon={<CopyOutlined />}>
          Duplicate
        </Menu.Item>
        
        <Menu.Divider />
        
        <Menu.Item 
          key="delete" 
          icon={<DeleteOutlined />} 
          danger
          onClick={(e) => handleDelete(item, e)}
          disabled={item.deletable === false}
        >
          Delete
        </Menu.Item>
      </Menu>
    );
  };

  const renderNewItemInput = (parentId) => {
    if (!creatingItem || creatingItem.parentId !== parentId) return null;

    const isFolder = creatingItem.type === 'folder';

    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: '8px 12px',
          paddingLeft: `${12 + (parentId ? 24 : 0)}px`,
          background: '#f5f5f6',
          borderLeft: '2px solid #3b82f6'
        }}
      >
        {isFolder ? (
          <FolderOutlined style={{ fontSize: 14, marginRight: 10, color: '#6b7280' }} />
        ) : (
          <FileOutlined style={{ fontSize: 14, marginRight: 10, color: '#6b7280' }} />
        )}
        
        <Input
          placeholder={isFolder ? 'Folder name' : 'Request name'}
          value={inlineEditValue}
          onChange={(e) => setInlineEditValue(e.target.value)}
          onPressEnter={handleCreateItem}
          onBlur={handleCreateItem}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              cancelCreatingItem();
            }
          }}
          autoFocus
          size="small"
          style={{ 
            flex: 1, 
            fontSize: 13,
            border: '1px solid #3b82f6'
          }}
        />
      </div>
    );
  };

  const renderItem = (item, level = 0, isLast = false) => {
    const isFolder = item.type === 'folder' || item.itemType === 'FOLDER';
    const isExpanded = expandedFolders.includes(item.id);
    const isLoading = loadingFolders[item.id];
    const isEditing = inlineEditingId === item.id;
    const isHovered = hoveredItem === item.id;
    const isFavorite = favorites.includes(item.id);
    const isPinned = pinnedItems.includes(item.id);
    const isSelected = !isFolder && selectedKey === item.id;

    if (isFolder) {
      return (
        <div key={item.id} style={{ position: 'relative' }}>
          {/* Vertical connecting line */}
          {level > 0 && (
            <div
              style={{
                position: 'absolute',
                left: `${8 + (level - 1) * 20 + 6}px`,
                top: 0,
                bottom: isLast ? '50%' : 0,
                width: '1px',
                background: '#f0f0f0',
                pointerEvents: 'none',
                zIndex: 0
              }}
            />
          )}
          
          <div
            draggable={!isEditing}
            onDragStart={(e) => handleDragStart(e, item)}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, item)}
            onClick={(e) => handleFolderClick(item, e)}
            onDoubleClick={(e) => handleDoubleClick(item, e)}
            onMouseEnter={() => setHoveredItem(item.id)}
            onMouseLeave={() => setHoveredItem(null)}
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '4px 8px',
              paddingLeft: `${8 + level * 20}px`,
              cursor: 'pointer',
              fontSize: 12,
              transition: 'all 0.15s ease',
              background: draggedItem?.id === item.id 
                ? '#e6f7ff' 
                : (selectedKey === item.id && !isExpanded)
                ? '#f5f5f6'
                : isHovered 
                ? '#fafafa' 
                : 'transparent',
              borderLeft: (isPinned || selectedKey === item.id) ? '2px solid #1890ff' : '2px solid transparent',
              position: 'relative',
              zIndex: 1
            }}
          >
            <span 
              onClick={(e) => toggleFolder(item, e)}
              style={{ 
                marginRight: 8,
                display: 'flex',
                alignItems: 'center',
                color: '#6b7280',
                transition: 'transform 0.2s ease'
              }}
            >
              {isLoading ? (
                <LoadingOutlined style={{ fontSize: 8 }} />
              ) : isExpanded ? (
                <DownOutlined style={{ fontSize: 8 }} />
              ) : (
                <RightOutlined style={{ fontSize: 8 }} />
              )}
            </span>
            
            {isPinned && <PushpinFilled style={{ fontSize: 10, marginRight: 4, color: '#1890ff' }} />}
            {isFavorite && <StarFilled style={{ fontSize: 10, marginRight: 4, color: '#faad14' }} />}
            
            {isEditing ? (
              <Input
                value={inlineEditValue}
                onChange={(e) => setInlineEditValue(e.target.value)}
                onPressEnter={() => handleInlineEditSave(item)}
                onBlur={() => handleInlineEditSave(item)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    handleInlineEditCancel();
                  }
                }}
                autoFocus
                size="small"
                style={{ flex: 1, fontSize: 12, height: 20 }}
                onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <span style={{ flex: 1, fontWeight: 500, color: '#262626' }}>{item.name}</span>
            )}
            
            {!isEditing && isHovered && (
              <div style={{ display: 'flex', gap: 0 }}>
                <Tooltip title="Add request">
                  <Button
                    type="text"
                    size="small"
                    icon={<PlusOutlined style={{ fontSize: 11 }} />}
                    onClick={(e) => {
                      e.stopPropagation();
                      startCreatingItem('request', item.id);
                    }}
                    style={{ padding: '0 4px', height: 20, minWidth: 20 }}
                  />
                </Tooltip>
                <Dropdown overlay={getContextMenu(item)} trigger={['click']}>
                  <Button 
                    type="text" 
                    size="small" 
                    icon={<MoreOutlined style={{ fontSize: 12 }} />}
                    onClick={(e) => e.stopPropagation()}
                    style={{ padding: '0 4px', height: 20, minWidth: 20 }}
                  />
                </Dropdown>
              </div>
            )}
          </div>

          {isExpanded && (
            <>
              {item.children && item.children.map((child, index) => 
                renderItem(child, level + 1, index === item.children.length - 1)
              )}
              {renderNewItemInput(item.id)}
            </>
          )}
        </div>
      );
    } else {
      const method = item.folderMeta?.method || 'GET';
      return (
        <div key={item.id} style={{ position: 'relative' }}>
          {/* Vertical connecting line */}
          {level > 0 && (
            <div
              style={{
                position: 'absolute',
                left: `${12 + (level - 1) * 24 + 6}px`,
                top: 0,
                bottom: isLast ? '50%' : 0,
                width: '1px',
                background: '#e5e7eb',
                pointerEvents: 'none',
                zIndex: 0
              }}
            />
          )}
          
          <div
            draggable={!isEditing}
            onDragStart={(e) => handleDragStart(e, item)}
            onClick={(e) => handleRequestClick(item, e)}
            onDoubleClick={(e) => handleDoubleClick(item, e)}
            onMouseEnter={() => setHoveredItem(item.id)}
            onMouseLeave={() => setHoveredItem(null)}
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '4px 8px',
              paddingLeft: `${8 + level * 20}px`,
              cursor: 'pointer',
              fontSize: 12,
              transition: 'all 0.15s ease',
              background: isSelected ? '#e6f7ff' : isHovered ? '#fafafa' : 'transparent',
              borderLeft: isSelected ? '2px solid #1890ff' : isPinned ? '2px solid #1890ff' : '2px solid transparent',
              position: 'relative',
              zIndex: 1
            }}
          >
            {isPinned && <PushpinFilled style={{ fontSize: 11, marginRight: 6, color: '#3b82f6' }} />}
            {isFavorite && <StarFilled style={{ fontSize: 11, marginRight: 6, color: '#f59e0b' }} />}
            
            <span 
              style={{ 
                color: methodColors[method],
                fontWeight: 600,
                marginRight: 10,
                fontSize: 11,
                minWidth: 45,
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}
            >
              {method}
            </span>
            
            {isEditing ? (
              <Input
                value={inlineEditValue}
                onChange={(e) => setInlineEditValue(e.target.value)}
                onPressEnter={() => handleInlineEditSave(item)}
                onBlur={() => handleInlineEditSave(item)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    handleInlineEditCancel();
                  }
                }}
                autoFocus
                size="small"
                style={{ flex: 1, fontSize: 13 }}
                onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <span style={{ flex: 1, color: '#1f2937' }}>{item.name}</span>
            )}
            
            {!isEditing && isHovered && (
              <Dropdown overlay={getContextMenu(item)} trigger={['click']}>
                <Button 
                  type="text" 
                  size="small" 
                  icon={<MoreOutlined style={{ fontSize: 14 }} />}
                  onClick={(e) => e.stopPropagation()}
                  style={{ padding: '2px 6px', height: 24, minWidth: 24 }}
                />
              </Dropdown>
            )}
          </div>
        </div>
      );
    }
  };

  return (
    <div style={{ 
      width: 260, 
      borderRight: '1px solid #f0f0f0',
      background: '#ffffff',
      display: 'flex',
      flexDirection: 'column',
      height: '100%'
    }}>
      {/* Header */}
      <div style={{ 
        padding: '12px 16px', 
        borderBottom: '1px solid #f0f0f0'
      }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: 10
        }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: '#262626' }}>Collections</span>
          <div style={{ display: 'flex', gap: 2 }}>
            <Tooltip title="New Folder">
              <Button 
                type="text" 
                size="small" 
                icon={<FolderOutlined style={{ fontSize: 13 }} />}
                onClick={() => startCreatingItem('folder', null)}
                style={{ padding: '2px 6px', height: 22 }}
              />
            </Tooltip>
            <Tooltip title="New Request">
              <Button 
                type="text" 
                size="small" 
                icon={<PlusOutlined style={{ fontSize: 13 }} />}
                onClick={() => startCreatingItem('request', null)}
                style={{ padding: '2px 6px', height: 22 }}
              />
            </Tooltip>
          </div>
        </div>
        
        <Input
          placeholder="Search..."
          prefix={<SearchOutlined style={{ color: '#bfbfbf', fontSize: 12 }} />}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          size="small"
          style={{ fontSize: 12 }}
        />
      </div>

      {/* Collections List */}
      <div style={{ flex: 1, overflow: 'auto' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 30 }}>
            <Spin size="small" />
          </div>
        ) : collections.length === 0 && !creatingItem ? (
          <div style={{ 
            padding: 30, 
            textAlign: 'center', 
            color: '#8c8c8c'
          }}>
            <FolderOutlined style={{ fontSize: 36, color: '#d9d9d9', marginBottom: 12 }} />
            <p style={{ fontSize: 12, marginBottom: 4, color: '#595959' }}>No collections yet</p>
            <p style={{ fontSize: 11, color: '#8c8c8c' }}>Create your first folder</p>
          </div>
        ) : (
          <>
            {collections.map((item, index) => 
              renderItem(item, 0, index === collections.length - 1)
            )}
            {renderNewItemInput(null)}
          </>
        )}
      </div>
    </div>
  );
}