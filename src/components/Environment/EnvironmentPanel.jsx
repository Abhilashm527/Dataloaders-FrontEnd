import React, { useState } from 'react';
import { List, Input, Button, Spin, Dropdown } from 'antd';
import { 
  PlusOutlined,
  SearchOutlined,
  HolderOutlined,
  MoreOutlined,
  EditOutlined,
  DeleteOutlined,
  CopyOutlined,
  DatabaseOutlined
} from '@ant-design/icons';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable, arrayMove } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// Sortable Environment Item
function SortableEnvironmentItem({ env, selectedEnv, onSelect, onEdit, onDelete, onDuplicate }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: env.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    padding: '8px 12px',
    cursor: 'pointer',
    background: selectedEnv?.id === env.id ? '#fff' : 'transparent',
    borderLeft: selectedEnv?.id === env.id ? '3px solid #1677ff' : '3px solid transparent',
    borderBottom: '1px solid #f0f0f0',
  };

  const menuItems = [
    {
      key: 'edit',
      label: 'Edit',
      icon: <EditOutlined style={{ fontSize: 12 }} />,
      onClick: () => onEdit(env),
    },
    {
      key: 'duplicate',
      label: 'Duplicate',
      icon: <CopyOutlined style={{ fontSize: 12 }} />,
      onClick: () => onDuplicate(env),
    },
    {
      type: 'divider',
    },
    {
      key: 'delete',
      label: 'Delete',
      icon: <DeleteOutlined style={{ fontSize: 12 }} />,
      danger: true,
      onClick: () => onDelete(env),
    },
  ];

  return (
    <div ref={setNodeRef} style={style}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div {...attributes} {...listeners} style={{ cursor: 'grab', display: 'flex', alignItems: 'center', padding: '0 4px' }}>
          <HolderOutlined style={{ fontSize: 14, color: '#bfbfbf' }} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }} onClick={() => onSelect(env)}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
            <span style={{ fontWeight: 500, fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {env.name}
            </span>
          </div>
          <div style={{ fontSize: 10, color: '#8c8c8c', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {env.description || 'No description'}
          </div>
        </div>
        <Dropdown 
          menu={{ items: menuItems }} 
          trigger={['click']}
          placement="bottomRight"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{ 
              padding: '4px 8px',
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
    </div>
  );
}

// Environment Panel Component (Left Sidebar)
export default function EnvironmentPanel({ 
  environments, 
  selectedEnv, 
  onSelect, 
  onAdd, 
  onEdit,
  onDelete,
  onDuplicate,
  onReorder, 
  loading 
}) {
  const [searchText, setSearchText] = useState('');

  const filteredEnvironments = environments.filter(env =>
    env.name.toLowerCase().includes(searchText.toLowerCase())
  );

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (active.id !== over.id) {
      const oldIndex = filteredEnvironments.findIndex((env) => env.id === active.id);
      const newIndex = filteredEnvironments.findIndex((env) => env.id === over.id);
      
      const newOrder = arrayMove(filteredEnvironments, oldIndex, newIndex);
      onReorder(newOrder);
    }
  };

  return (
    <div style={{ 
      width: 260, 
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
          placeholder="Search..."
          prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          style={{ borderRadius: 4 }}
        />
      </div>
      
      <div style={{ flex: 1, overflow: 'auto' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 20 }}>
            <Spin />
          </div>
        ) : environments.length === 0 ? (
          <div style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            paddingTop: '35%',
            paddingLeft: 20,
            paddingRight: 20,
            textAlign: 'center'
          }}>
            <DatabaseOutlined style={{ fontSize: 48, color: '#d9d9d9', marginBottom: 16 }} />
            <h3 style={{ fontSize: 14, color: '#595959', marginBottom: 8, fontWeight: 500 }}>
              No environments yet
            </h3>
            <div 
              onClick={onAdd}
              style={{ 
                fontSize: 13, 
                color: '#8c8c8c', 
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 12px',
                borderRadius: 4,
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#f5f5f5';
                e.currentTarget.style.color = '#595959';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = '#8c8c8c';
              }}
            >
              <PlusOutlined style={{ fontSize: 12 }} />
              <span>Create environment</span>
            </div>
          </div>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={filteredEnvironments.map(env => env.id)} strategy={verticalListSortingStrategy}>
              {filteredEnvironments.map((env) => (
                <SortableEnvironmentItem
                  key={env.id}
                  env={env}
                  selectedEnv={selectedEnv}
                  onSelect={onSelect}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onDuplicate={onDuplicate}
                />
              ))}
            </SortableContext>
          </DndContext>
        )}
      </div>
    </div>
  );
}