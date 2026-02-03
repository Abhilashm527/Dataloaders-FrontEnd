import React, { memo } from 'react';
import { Dropdown, Menu, Typography, message, theme } from 'antd';
import { MoreOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';

const { Text } = Typography;

/**
 * ComponentListItem renders a single item in the component panel list.
 * It displays an icon, the item name, and a dropdown with edit/delete actions.
 * Props:
 * - item: the data object representing the resource/component.
 * - icon: JSX element for the leading icon.
 * - isSelected: boolean indicating if this item is currently selected.
 * - onClick: handler when the item row is clicked.
 * - onEdit: handler for edit action.
 * - onDelete: handler for delete action.
 */
const ComponentListItem = ({ item, icon, indent = 0, isSelected, onClick, onEdit, onDelete, isDraft }) => {
    const { token } = theme.useToken();

    const handleMenuClick = ({ key, domEvent }) => {
        domEvent.stopPropagation();
        if (key === 'edit') {
            if (onEdit) onEdit(item);
        } else if (key === 'delete') {
            if (onDelete) {
                onDelete(item.id);
            }
        }
    };

    const menu = (
        <Menu
            onClick={handleMenuClick}
            items={[
                {
                    key: 'edit',
                    icon: <EditOutlined />,
                    label: 'Edit'
                },
                {
                    key: 'delete',
                    icon: <DeleteOutlined />,
                    label: 'Delete',
                    danger: true
                },
            ]}
        />
    );

    const containerStyle = {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: `4px 14px 4px ${8 + indent}px`, // Apply indent to left padding
        cursor: 'pointer',
        minHeight: 28,
        height: 28,
        margin: '1px 0',
        borderLeft: isSelected ? `2px solid ${token.colorPrimary}` : '2px solid transparent',
        background: isSelected
            ? '#e6f7ff'
            : 'transparent',
        transition: 'all 0.15s ease',
    };

    const iconStyle = {
        fontSize: 14,
        color: isSelected ? token.colorPrimary : '#8c8c8c', // Gray when not selected
        display: 'flex',
        alignItems: 'center',
        lineHeight: 1,
    };


    const textStyle = {
        fontSize: 13,
        color: isSelected ? token.colorText : token.colorTextSecondary,
        fontWeight: isSelected ? 500 : 400,
        lineHeight: '20px',
    };

    const moreIconStyle = {
        fontSize: 14,
        color: token.colorTextTertiary,
        padding: '4px', // Match header icon padding
        borderRadius: 2,
        transition: 'all 0.15s',
        cursor: 'pointer',
        lineHeight: 1,
    };

    return (
        <>
            <style>
                {`
                    .component-list-item:hover {
                        background-color: ${!isSelected ? token.colorFillTertiary : ''} !important;
                    }
                    .more-icon:hover {
                        background-color: ${token.colorFillSecondary};
                    }
                `}
            </style>
            <div
                className="component-list-item"
                style={containerStyle}
                onClick={onClick}
            >
                <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={iconStyle}>
                        {icon}
                    </span>
                    <Text
                        style={{ ...textStyle, flex: 1 }}
                        ellipsis={{ tooltip: item.name || item.resourceName || 'Untitled' }}
                    >
                        {item.name || item.resourceName || 'Untitled'}
                    </Text>
                    {isDraft && (
                        <span style={{
                            fontSize: 10,
                            color: '#fa8c16',
                            background: '#fff7e6',
                            border: '1px solid #ffd591',
                            padding: '0 4px',
                            borderRadius: 4,
                            lineHeight: '16px',
                            whiteSpace: 'nowrap'
                        }}>
                            Drafted
                        </span>
                    )}
                </div>

                <Dropdown
                    overlay={menu}
                    trigger={['click']}
                    placement="bottomRight"
                >
                    <div
                        className="more-icon"
                        onClick={(e) => e.stopPropagation()}
                        style={moreIconStyle}
                    >
                        <MoreOutlined />
                    </div>
                </Dropdown>
            </div>
        </>
    );
};

// Custom comparison to prevent re-renders when function props change but data remains same
const areEqual = (prevProps, nextProps) => {
    return (
        prevProps.isSelected === nextProps.isSelected &&
        prevProps.isDraft === nextProps.isDraft &&
        prevProps.item.id === nextProps.item.id &&
        prevProps.item.name === nextProps.item.name &&
        prevProps.item.resourceName === nextProps.item.resourceName &&
        prevProps.indent === nextProps.indent
    );
};

export default memo(ComponentListItem, areEqual);