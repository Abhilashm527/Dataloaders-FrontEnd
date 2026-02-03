import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import {
    useReactTable,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    flexRender,
} from '@tanstack/react-table';
import { Input, Button, Space, Pagination, Modal, message, Checkbox, Typography, Drawer, Tag, Divider, Descriptions, Table as AntTable, Tooltip, Dropdown, Spin } from 'antd';
import AIService from '../../services/AIService';
import DataTableService from '../../services/DataTableService';
import {
    SearchOutlined,
    PlusOutlined,
    DeleteOutlined,
    SaveOutlined,
    SortAscendingOutlined,
    SortDescendingOutlined,
    InfoCircleOutlined,
    CalendarOutlined,
    DatabaseOutlined,
    FieldStringOutlined,
    ThunderboltOutlined,
    EllipsisOutlined,
    ExperimentOutlined,
    SettingOutlined,
    DownOutlined,
    CloseOutlined,
    FileSearchOutlined,
    BlockOutlined,
    BulbOutlined,
    MessageOutlined,
    SendOutlined,
    UserOutlined,
    RobotOutlined,
    CommentOutlined,
    TableOutlined,
    PlusCircleOutlined,
    LoadingOutlined,
    CheckCircleOutlined,
    ReloadOutlined
} from '@ant-design/icons';

const { Text, Title, Paragraph } = Typography;

const ConfigurableTable = ({
    tableId,
    tableName,
    description,
    createdAt,
    updatedAt,
    initialColumns = [],
    initialData = [],
    onUpdate,
    onDelete
}) => {
    const [data, setData] = useState(initialData || []);
    const [columns, setColumns] = useState(initialColumns);
    const [globalFilter, setGlobalFilter] = useState('');
    const [debouncedFilter, setDebouncedFilter] = useState('');
    const [sorting, setSorting] = useState([]);
    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
    const [totalElements, setTotalElements] = useState(0);
    const [totalDocumentCount, setTotalDocumentCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [editingCell, setEditingCell] = useState(null);
    const [editValue, setEditValue] = useState('');
    const [rowSelection, setRowSelection] = useState({});
    const [saving, setSaving] = useState(false);
    const [showInfo, setShowInfo] = useState(false);
    const [aiChatVisible, setAiChatVisible] = useState(false);
    const [aiMessages, setAiMessages] = useState([
        { role: 'assistant', content: `Hello! I'm your AI Data Assistant for "${tableName}". I can help you generate specific data, analyze records, or answer questions about this table. What's on your mind?` }
    ]);
    const [aiChatInput, setAiChatInput] = useState('');
    const [aiChatLoading, setAiChatLoading] = useState(false);
    const chatEndRef = useRef(null);

    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        if (aiChatVisible) {
            scrollToBottom();
        }
    }, [aiMessages, aiChatVisible, aiChatLoading]);

    // Manual search trigger
    const handleSearch = () => {
        setDebouncedFilter(globalFilter);
        setPagination(prev => ({ ...prev, pageIndex: 0 }));
    };

    const fetchData = useCallback(async () => {
        if (!tableId) return;

        try {
            setLoading(true);
            const { pageIndex, pageSize } = pagination;
            const sortBy = sorting.length > 0 ? sorting[0].id : '';
            const sortDir = sorting.length > 0 ? (sorting[0].desc ? 'desc' : 'asc') : 'asc';

            console.log(`[ConfigurableTable] Fetching records for table ${tableId}`, { pageIndex, pageSize, sortBy, sortDir, searchTerm: debouncedFilter });

            const response = await DataTableService.getDataTableRecords(tableId, {
                page: pageIndex,
                size: pageSize,
                sortBy,
                sortDir,
                searchTerm: debouncedFilter
            });

            console.log(`[ConfigurableTable] Received response:`, response);

            // Also fetch total document count
            try {
                const countRes = await DataTableService.getTableRecordCount(tableId);
                setTotalDocumentCount(countRes.count || 0);
            } catch (countErr) {
                console.error('Failed to fetch total count:', countErr);
            }

            if (response && response.content) {
                // Map the nested data field but keep record ID
                const mappedData = response.content.map(item => ({
                    ...item.data,
                    _recordId: item.id, // Internal ID from the record wrapper
                    id: item.data.id || item.id // Ensure we have a unique ID for React Table
                }));
                setData(mappedData);
                setTotalElements(response.totalElements);

                if (mappedData.length === 0 && debouncedFilter) {
                    message.info(`No data found for value: "${debouncedFilter}"`);
                }
            } else if (Array.isArray(response)) {
                // Fallback for non-paginated arrays
                const mappedData = response.map(item => ({
                    ...(item.data || item),
                    _recordId: item.id,
                    id: item.id || (item.data && item.data.id)
                }));
                setData(mappedData);
                setTotalElements(response.length);

                if (mappedData.length === 0 && debouncedFilter) {
                    message.info(`No results matching: "${debouncedFilter}"`);
                }
            } else {
                setData([]);
                setTotalElements(0);
                if (debouncedFilter) {
                    message.info(`No results found for "${debouncedFilter}"`);
                }
            }
        } catch (error) {
            console.error('[ConfigurableTable] Failed to fetch data:', error);
            message.error('Failed to load table records');
            setData([]);
            setTotalElements(0);
        } finally {
            setLoading(false);
        }
    }, [tableId, pagination, sorting, debouncedFilter]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const tableColumns = useMemo(() => {
        const baseColumns = columns.map(col => {
            const columnKey = col.accessorKey || col.id;
            return {
                ...col,
                cell: ({ row, column, getValue }) => {
                    const currentColumnKey = column.columnDef.accessorKey || column.id;
                    const cellKey = `${row.id}-${currentColumnKey}`;
                    const isEditing = editingCell === cellKey;
                    const value = getValue();

                    if (isEditing) {
                        return (
                            <Input
                                autoFocus
                                size="small"
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Escape') {
                                        setEditingCell(null);
                                    }
                                }}
                                onBlur={() => {
                                    // Only save if editingCell is still this cell (not cancelled by Esc)
                                    if (editingCell === cellKey) {
                                        const rowId = row.original.id;
                                        setData(prev => prev.map(r =>
                                            (r.id === rowId) ? { ...r, [currentColumnKey]: editValue } : r
                                        ));
                                        setEditingCell(null);
                                    }
                                }}
                                onPressEnter={(e) => e.target.blur()}
                                suffix={
                                    <CloseOutlined
                                        style={{ fontSize: '12px', color: '#bfbfbf', cursor: 'pointer' }}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setEditingCell(null);
                                        }}
                                    />
                                }
                                style={{
                                    width: '100%',
                                    margin: 0,
                                    height: '24px', // Smaller height for "small" theme
                                    border: '1px solid #1677ff',
                                    borderRadius: '4px',
                                    fontSize: '12px',
                                    boxShadow: '0 0 0 2px rgba(22, 119, 255, 0.1)'
                                }}
                            />
                        );
                    }

                    const getDisplayValue = (val) => {
                        if (val === null || val === undefined) return '';
                        if (typeof val === 'object') return JSON.stringify(val);
                        return String(val);
                    };

                    const displayValue = getDisplayValue(value);

                    return (
                        <div
                            onClick={(e) => {
                                e.stopPropagation();
                                setEditingCell(cellKey);
                                setEditValue(displayValue);
                            }}
                            style={{
                                cursor: 'text',
                                padding: '4px 8px',
                                minHeight: '28px',
                                display: 'flex',
                                alignItems: 'center',
                                width: '100%',
                                transition: 'all 0.1s ease',
                                color: value ? '#262626' : '#bfbfbf',
                                border: '1px solid transparent',
                                borderRadius: '4px',
                                fontSize: '12px'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.background = '#f8fafc';
                                e.currentTarget.style.borderColor = '#e2e8f0';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.background = 'transparent';
                                e.currentTarget.style.borderColor = 'transparent';
                            }}
                        >
                            {displayValue || <span style={{ fontSize: '10px', fontStyle: 'italic', opacity: 0.5 }}>-</span>}
                        </div>
                    );
                }
            };
        });

        return [
            {
                id: 'select',
                header: ({ table }) => (
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%' }}>
                        <Checkbox
                            checked={table.getIsAllPageRowsSelected()}
                            indeterminate={table.getIsSomePageRowsSelected()}
                            onChange={table.getToggleAllPageRowsSelectedHandler()}
                            style={{ scale: '0.9' }}
                        />
                    </div>
                ),
                cell: ({ row }) => (
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%' }}>
                        <Checkbox
                            checked={row.getIsSelected()}
                            disabled={!row.getCanSelect()}
                            onChange={row.getToggleSelectedHandler()}
                            style={{ scale: '0.9' }}
                        />
                    </div>
                ),
                size: 40,
            },
            ...baseColumns
        ];
    }, [columns, data, editingCell, editValue]);

    const table = useReactTable({
        data,
        columns: tableColumns,
        state: { globalFilter, sorting, rowSelection, pagination },
        enableRowSelection: true,
        manualPagination: true,
        manualSorting: true,
        manualFiltering: true,
        pageCount: Math.ceil(totalElements / pagination.pageSize),
        onRowSelectionChange: setRowSelection,
        onGlobalFilterChange: setGlobalFilter,
        onSortingChange: setSorting,
        onPaginationChange: setPagination,
        getCoreRowModel: getCoreRowModel(),
        getRowId: row => row.id || row._recordId,
    });

    const handleSave = async () => {
        try {
            setSaving(true);

            // Separate new records (temp IDs) from existing ones
            const newRecords = data.filter(r => r.id?.toString().startsWith('row-'));
            const existingRecords = data.filter(r => !r.id?.toString().startsWith('row-'));

            // 1. Save new records if any
            if (newRecords.length > 0) {
                // Remove both temporary 'id' and potential '_recordId' before posting
                const recordsToPost = newRecords.map(({ id, _recordId, ...rest }) => rest);
                await DataTableService.addTableRecords(tableId, recordsToPost);
            }

            // 2. Update overall table (schema and existing data)
            await onUpdate?.(tableId, { data, columns });

            message.success('Changes successfully deployed');
            fetchData(); // Refresh to get real IDs from backend
        } catch (error) {
            console.error('Error saving table:', error);
            message.error('Integration failure: could not persist data');
        } finally {
            setSaving(false);
        }
    };

    const addRow = () => {
        const newId = `row-${Date.now()}`;
        const newRow = { id: newId };
        columns.forEach(col => { newRow[col.accessorKey || col.id] = ''; });
        setData(prev => [...prev, newRow]);
        if (columns.length > 0) {
            setTimeout(() => {
                const firstColKey = columns[0].accessorKey || columns[0].id;
                setEditingCell(`${newId}-${firstColKey}`);
                setEditValue('');
            }, 0);
        }
    };

    const handleAIAction = async (actionType, actionLabel) => {
        message.loading({ content: `AI is ${actionLabel}...`, key: 'ai_action' });

        try {
            let prompt = "";
            const columnNames = columns.map(c => c.header).join(", ");
            const accessorKeys = columns.map(c => c.accessorKey || c.id).join(", ");

            if (actionType === 'generate') {
                prompt = `i need to populate somedata for table id ${tableId}. 
                Context: Table name "${tableName}", Columns: [${accessorKeys}]. 
                Instruction: Return a JSON array of 5 objects matching these keys. No other text.`;
            } else if (actionType === 'summarize') {
                prompt = `Analysis request for table id ${tableId}. Analyze and summarize the following data from table "${tableName}" with columns [${columnNames}]: 
                Data: ${JSON.stringify(data.slice(0, 20))}.`;
            } else if (actionType === 'validate') {
                prompt = `Validation request for table id ${tableId}. Check data integrity for table "${tableName}" with columns [${columnNames}]. 
                Data subset: ${JSON.stringify(data.slice(0, 20))}.`;
            } else if (actionType === 'smart-fill') {
                prompt = `Smart-fill request for table id ${tableId}. Suggest content to fill empty cells for table "${tableName}" with columns [${columnNames}]. 
                Context: ${JSON.stringify(data.slice(0, 10))}.`;
            }

            const response = await AIService.getAIResponse(prompt, tableId, 'active-user');
            const aiText = typeof response === 'string' ? response : (response.response || response.message || JSON.stringify(response));

            if (actionType === 'generate') {
                try {
                    // Extract JSON if AI wrapped it in markdown or text
                    const jsonMatch = aiText.match(/\[\s*\{.*\}\s*\]/s);
                    const jsonString = jsonMatch ? jsonMatch[0] : aiText;
                    const newData = JSON.parse(jsonString);

                    if (Array.isArray(newData)) {
                        const dataWithIds = newData.map(row => ({
                            ...row,
                            id: `ai-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`
                        }));
                        setData(prev => [...prev, ...dataWithIds]);
                        message.success({ content: `Generated ${newData.length} synthetic records`, key: 'ai_action' });
                    } else {
                        throw new Error("AI response was not a valid data array");
                    }
                } catch (e) {
                    console.error("Failed to parse AI data:", e);
                    Modal.info({
                        title: 'AI Generated Content',
                        content: <pre style={{ maxHeight: '400px', overflow: 'auto', background: '#f8fafc', padding: '12px', borderRadius: '8px' }}>{aiText}</pre>,
                        width: 600,
                        okText: 'Close'
                    });
                    message.warning({ content: "AI provided text instead of structured data", key: 'ai_action' });
                }
            } else {
                Modal.info({
                    title: (
                        <Space>
                            <ExperimentOutlined style={{ color: '#722ed1' }} />
                            <span>AI {actionLabel} Result</span>
                        </Space>
                    ),
                    content: (
                        <div style={{ marginTop: 16 }}>
                            <div style={{
                                padding: '16px',
                                background: '#f9f0ff',
                                border: '1px solid #d3adf7',
                                borderRadius: '8px',
                                color: '#531dab',
                                fontSize: '14px',
                                lineHeight: '1.6'
                            }}>
                                {aiText}
                            </div>
                        </div>
                    ),
                    width: 600,
                    okText: 'Understood'
                });
            }
        } catch (error) {
            console.error('AI Integration Error:', error);
            message.error({ content: `Cloud AI unavailable: ${error.message}`, key: 'ai_action' });
        }
    };

    const handleSendChatMessage = async () => {
        if (!aiChatInput.trim()) return;

        const userMsg = { role: 'user', content: aiChatInput, timestamp: new Date().toLocaleTimeString() };
        setAiMessages(prev => [...prev, userMsg]);
        const currentInput = aiChatInput;
        setAiChatInput('');
        setAiChatLoading(true);

        try {
            const accessorKeys = columns.map(c => c.accessorKey || c.id).join(", ");
            const columnNames = columns.map(c => c.header).join(", ");

            const prompt = `You are an AI Data Expert assisting with the table "${tableName}" (ID: ${tableId}).
            Columns: [${columnNames}] (Keys: [${accessorKeys}]).
            
            Current Task: ${currentInput}
            
            Instructions:
            1. If the user asks to generate or populate data, MUST return a JSON array of objects.
            2. Each object keys must perfectly match the keys: [${accessorKeys}].
            3. If it's a general question, provide a helpful textual response.
            4. Keep responses focused on this specific table context.`;

            const response = await AIService.getAIResponse(prompt, tableId, 'active-user');
            const aiText = typeof response === 'string' ? response : (response.response || response.message || JSON.stringify(response));

            const aiMsg = {
                role: 'assistant',
                content: aiText,
                timestamp: new Date().toLocaleTimeString()
            };

            // Detect JSON data in response
            try {
                const jsonMatch = aiText.match(/\[\s*\{.*\}\s*\]/s);
                if (jsonMatch) {
                    aiMsg.detectedData = JSON.parse(jsonMatch[0]);
                }
            } catch (e) {
                console.log("No valid JSON data detected in AI response");
            }

            setAiMessages(prev => [...prev, aiMsg]);
        } catch (error) {
            setAiMessages(prev => [...prev, {
                role: 'assistant',
                content: `Integration Error: ${error.message}. Please check if the AI service on port 8888 is operational.`,
                timestamp: new Date().toLocaleTimeString()
            }]);
        } finally {
            setAiChatLoading(false);
        }
    };

    const populateFromChat = (dataArray) => {
        if (!Array.isArray(dataArray)) return;

        try {
            const dataWithIds = dataArray.map(row => ({
                ...row,
                id: `ai-chat-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`
            }));

            setData(prev => [...prev, ...dataWithIds]);
            message.success({ content: `Successfully committed ${dataArray.length} records to local state`, key: 'ai_action' });
        } catch (error) {
            message.error("Failed to map generated data to table schema");
        }
    };

    const deleteSelectedRows = () => {
        const selectedIds = Object.keys(rowSelection);
        if (selectedIds.length === 0) return;
        Modal.confirm({
            title: 'Confirm Deletion',
            icon: <DeleteOutlined style={{ color: '#ef4444' }} />,
            content: `You are about to permanently remove ${selectedIds.length} records. This action cannot be undone.`,
            okText: 'Delete Records',
            okType: 'danger',
            cancelText: 'Cancel',
            centered: true,
            onOk: async () => {
                try {
                    // Map selected UI IDs to the corresponding record and then to its backend _recordId
                    const recordsToDelete = data.filter(r => rowSelection[r.id || r._recordId]);

                    const backendIds = recordsToDelete
                        .filter(r => r._recordId && !r.id?.toString().startsWith('row-'))
                        .map(r => r._recordId);

                    // Delete from backend if they exist there
                    if (backendIds.length > 0) {
                        await Promise.all(backendIds.map(id => DataTableService.deleteTableRecord(id)));
                    }

                    // Update local state
                    setData(prev => prev.filter(row => !rowSelection[row.id || row._recordId]));
                    setRowSelection({});
                    message.success(`Successfully deleted ${selectedIds.length} records`);
                } catch (error) {
                    console.error('Error deleting records:', error);
                    message.error('Failed to delete some records from the server');
                }
            }
        });
    };

    const addColumn = () => {
        Modal.confirm({
            title: 'Define New Column',
            content: (
                <div style={{ marginTop: 16 }}>
                    <Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: 8 }}>
                        Column Header Name
                    </Text>
                    <Input
                        id="new-column-name"
                        placeholder="e.g. Status, Category"
                        autoFocus
                        onPressEnter={(e) => {
                            const columnName = e.target.value.trim();
                            if (columnName) {
                                const newColumn = {
                                    id: `col-${Date.now()}`,
                                    accessorKey: columnName,
                                    header: columnName,
                                    dataType: 'string'
                                };
                                setColumns([...columns, newColumn]);
                                const newData = data.map(row => ({ ...row, [columnName]: '' }));
                                setData(newData);
                                Modal.destroyAll();
                                message.success('Schema updated with new column');
                            }
                        }}
                    />
                </div>
            ),
            icon: <PlusOutlined style={{ color: '#1677ff' }} />,
            okText: 'Add Column',
            centered: true,
            onOk: () => {
                const input = document.getElementById('new-column-name');
                const columnName = input?.value.trim();
                if (columnName) {
                    const newColumn = {
                        id: `col-${Date.now()}`,
                        accessorKey: columnName,
                        header: columnName,
                        dataType: 'string'
                    };
                    setColumns([...columns, newColumn]);
                    const newData = data.map(row => ({ ...row, [columnName]: '' }));
                    setData(newData);
                    message.success('Schema updated');
                }
            },
        });
    };

    const aiMenuItems = [
        { key: 'chat', label: 'Open AI Conversation', icon: <CommentOutlined />, onClick: () => setAiChatVisible(true) },
        { type: 'divider' },
        { key: 'generate', label: 'Generate Synthetic Data', icon: <ThunderboltOutlined />, onClick: () => handleAIAction('generate', 'generating synthetic data') },
        { key: 'summarize', label: 'Analyze & Summarize', icon: <FileSearchOutlined />, onClick: () => handleAIAction('summarize', 'analyzing data patterns') },
        { key: 'validate', label: 'Validate Data Integrity', icon: <CheckCircleOutlined />, onClick: () => handleAIAction('validate', 'validating records') },
        { type: 'divider' },
        { key: 'smart-fill', label: 'Smart Fill Missing Values', icon: <BulbOutlined />, onClick: () => handleAIAction('smart-fill', 'filling missing cells') },
    ];

    return (
        <div style={{
            height: '100%',
            display: 'flex',
            flexDirection: 'row',
            background: '#fff',
            overflow: 'hidden'
        }}>
            {/* Left Section: Main Table Content */}
            <div style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                padding: '12px',
                background: '#fafafa',
                overflow: 'hidden'
            }}>
                <div style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    background: '#fff',
                    borderRadius: '8px',
                    border: '1px solid #f0f0f0',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                    overflow: 'hidden'
                }}>
                    {/* Redesigned Floating Toolbar - Small Theme */}
                    <div style={{
                        background: '#fff',
                        padding: '8px 12px',
                        borderBottom: '1px solid #f0f0f0',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Space.Compact size="small">
                                <Input
                                    placeholder="Search records..."
                                    prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
                                    value={globalFilter ?? ''}
                                    onChange={(e) => setGlobalFilter(e.target.value)}
                                    onPressEnter={handleSearch}
                                    style={{
                                        width: 180,
                                        borderRadius: '4px 0 0 4px',
                                        background: '#fafafa',
                                        border: '1px solid #d9d9d9',
                                    }}
                                    allowClear
                                    onClear={() => {
                                        setGlobalFilter('');
                                        setDebouncedFilter('');
                                        setPagination(prev => ({ ...prev, pageIndex: 0 }));
                                    }}
                                />
                                <Button
                                    type="primary"
                                    icon={<SearchOutlined />}
                                    onClick={handleSearch}
                                    style={{
                                        borderRadius: '0 4px 4px 0',
                                        background: '#0f172a',
                                        borderColor: '#0f172a'
                                    }}
                                >
                                    Search
                                </Button>
                            </Space.Compact>
                            <Divider type="vertical" />
                            <Space size={4}>
                                <Button
                                    size="small"
                                    icon={<PlusOutlined />}
                                    onClick={addRow}
                                    style={{ borderRadius: '4px' }}
                                >
                                    Row
                                </Button>
                                <Button
                                    size="small"
                                    icon={<PlusOutlined />}
                                    onClick={addColumn}
                                    style={{ borderRadius: '4px' }}
                                >
                                    Column
                                </Button>
                            </Space>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Button
                                size="small"
                                onClick={() => setAiChatVisible(!aiChatVisible)}
                                icon={<ExperimentOutlined />}
                                type={aiChatVisible ? "primary" : "default"}
                                style={{
                                    borderRadius: '4px',
                                    fontWeight: 500,
                                    background: aiChatVisible ? '#722ed1' : undefined,
                                    borderColor: aiChatVisible ? '#722ed1' : undefined,
                                }}
                            >
                                AI Assistant
                            </Button>

                            <Tooltip title="Refresh Data">
                                <Button
                                    size="small"
                                    icon={<ReloadOutlined spin={loading} />}
                                    onClick={() => fetchData()}
                                    style={{ borderRadius: '4px' }}
                                />
                            </Tooltip>

                            <Button
                                size="small"
                                icon={<InfoCircleOutlined />}
                                onClick={() => setShowInfo(true)}
                                style={{ borderRadius: '4px' }}
                            />

                            <Dropdown
                                menu={{
                                    items: [
                                        {
                                            key: 'delete', label: 'Delete Table', danger: true, icon: <DeleteOutlined />, onClick: () => {
                                                Modal.confirm({
                                                    title: 'Destroy Table?',
                                                    content: `This will permanently delete the entire "${tableName}" structure and all associated data.`,
                                                    okText: 'Delete Everything',
                                                    okType: 'danger',
                                                    centered: true,
                                                    onOk: () => onDelete?.(tableId),
                                                });
                                            }
                                        },
                                        { key: 'settings', label: 'Table Settings', icon: <SettingOutlined /> }
                                    ]
                                }}
                                placement="bottomRight"
                            >
                                <Button
                                    size="small"
                                    icon={<EllipsisOutlined />}
                                    style={{ borderRadius: '4px' }}
                                />
                            </Dropdown>

                            <Button
                                type="primary"
                                size="small"
                                icon={<SaveOutlined />}
                                onClick={handleSave}
                                loading={saving}
                                style={{
                                    borderRadius: '4px',
                                    fontWeight: 600,
                                    background: '#0f172a',
                                    border: 'none',
                                    marginLeft: '4px'
                                }}
                            >
                                Save Deployment
                            </Button>
                        </div>
                    </div>

                    {/* Main Table Grid - Enhanced Surface */}
                    <div style={{
                        flex: 1,
                        overflow: 'hidden',
                        background: '#fff',
                        border: '1px solid #f1f5f9',
                        borderRadius: '0 0 12px 12px',
                        display: 'flex',
                        flexDirection: 'column',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
                        position: 'relative'
                    }}>
                        {loading && (
                            <div style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                right: 0,
                                bottom: 0,
                                background: 'rgba(255, 255, 255, 0.7)',
                                zIndex: 100,
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center'
                            }}>
                                <Spin size="large" />
                            </div>
                        )}
                        <div style={{ flex: 1, overflow: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0 }}>
                                <thead style={{ position: 'sticky', top: 0, zIndex: 10 }}>
                                    {table.getHeaderGroups().map(headerGroup => (
                                        <tr key={headerGroup.id}>
                                            <th style={{
                                                width: '32px',
                                                background: '#fafafa',
                                                padding: '8px',
                                                borderBottom: '1px solid #f0f0f0',
                                                textAlign: 'center'
                                            }}>
                                                <Text type="secondary" style={{ fontSize: '10px', fontWeight: 600 }}>#</Text>
                                            </th>
                                            {headerGroup.headers.map(header => (
                                                <th
                                                    key={header.id}
                                                    style={{
                                                        background: '#fafafa',
                                                        padding: '8px 12px',
                                                        borderBottom: '1px solid #f0f0f0',
                                                        textAlign: 'left',
                                                        width: header.column.id === 'select' ? '40px' : 'auto',
                                                    }}
                                                >
                                                    <div
                                                        onClick={header.column.getToggleSortingHandler()}
                                                        style={{
                                                            cursor: header.column.id === 'select' ? 'default' : 'pointer',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'space-between'
                                                        }}
                                                    >
                                                        <Text strong style={{
                                                            fontSize: '11px',
                                                            color: '#595959',
                                                            textTransform: 'uppercase',
                                                        }}>
                                                            {flexRender(header.column.columnDef.header, header.getContext())}
                                                        </Text>
                                                        {header.column.id !== 'select' && (
                                                            <div style={{ width: 14 }}>
                                                                {{
                                                                    asc: <SortAscendingOutlined style={{ fontSize: 10, color: '#1677ff' }} />,
                                                                    desc: <SortDescendingOutlined style={{ fontSize: 10, color: '#1677ff' }} />,
                                                                }[header.column.getIsSorted()] ?? <div style={{ opacity: 0 }}><SortAscendingOutlined /></div>}
                                                            </div>
                                                        )}
                                                    </div>
                                                </th>
                                            ))}
                                        </tr>
                                    ))}
                                </thead>
                                <tbody>
                                    {table.getRowModel().rows.map((row, rowIndex) => (
                                        <tr
                                            key={row.id}
                                            style={{
                                                background: row.getIsSelected() ? '#f0f9ff' : rowIndex % 2 === 0 ? '#fff' : '#fcfcfd',
                                                transition: 'all 0.15s ease'
                                            }}
                                        >
                                            <td style={{
                                                padding: '8px',
                                                color: '#bfbfbf',
                                                textAlign: 'center',
                                                fontSize: '10px',
                                                borderBottom: '1px solid #f0f0f0'
                                            }}>
                                                {rowIndex + 1}
                                            </td>
                                            {row.getVisibleCells().map(cell => (
                                                <td
                                                    key={cell.id}
                                                    style={{
                                                        padding: cell.column.id === 'select' ? '0' : '4px',
                                                        borderBottom: '1px solid #f0f0f0'
                                                    }}
                                                >
                                                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {data.length === 0 && !loading && (
                                <div style={{
                                    padding: '100px 0',
                                    textAlign: 'center',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center'
                                }}>
                                    <div style={{
                                        width: 64,
                                        height: 64,
                                        background: '#f1f5f9',
                                        borderRadius: '16px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        marginBottom: 20
                                    }}>
                                        {debouncedFilter ? <SearchOutlined style={{ fontSize: 24, color: '#94a3b8' }} /> : <DatabaseOutlined style={{ fontSize: 24, color: '#94a3b8' }} />}
                                    </div>
                                    <Title level={5} style={{ color: '#1e293b', marginBottom: 8 }}>
                                        {debouncedFilter ? 'No Data Found' : 'Empty Table Container'}
                                    </Title>
                                    <Paragraph type="secondary" style={{ maxWidth: 350, marginBottom: 24 }}>
                                        {debouncedFilter
                                            ? `There is no data found with this value: "${debouncedFilter}". Please try a different search term.`
                                            : 'Start populating your table with records or use AI Assist to generate synthetic data for testing.'}
                                    </Paragraph>
                                    <Space>
                                        {debouncedFilter ? (
                                            <Button onClick={() => {
                                                setGlobalFilter('');
                                                setDebouncedFilter('');
                                                setPagination(prev => ({ ...prev, pageIndex: 0 }));
                                            }} icon={<CloseOutlined />} style={{ borderRadius: '8px' }}>
                                                Clear Search
                                            </Button>
                                        ) : (
                                            <>
                                                <Button type="primary" onClick={addRow} icon={<PlusOutlined />} style={{ borderRadius: '8px' }}>
                                                    Manual Entry
                                                </Button>
                                                <Button ghost onClick={() => handleAIAction('generate', 'generating initial data')} icon={<ExperimentOutlined />} style={{ borderRadius: '8px', color: '#722ed1', borderColor: '#d3adf7' }}>
                                                    AI Populate
                                                </Button>
                                            </>
                                        )}
                                    </Space>
                                </div>
                            )}
                        </div>

                        {/* Glassy Pagination Footer */}
                        {data.length > 0 && (
                            <div style={{
                                padding: '16px 24px',
                                borderTop: '1px solid #f1f5f9',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                background: '#fff'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <Text type="secondary" style={{ fontSize: '12px' }}>
                                        {debouncedFilter
                                            ? `Matched ${totalElements} of ${totalDocumentCount} documents`
                                            : `Total documents: ${totalDocumentCount}`}
                                    </Text>
                                    {Object.keys(rowSelection).length > 0 && (
                                        <Tag color="blue" closable onClose={() => setRowSelection({})} style={{ borderRadius: '4px', margin: 0 }}>
                                            {Object.keys(rowSelection).length} selected
                                        </Tag>
                                    )}
                                    {Object.keys(rowSelection).length > 0 && (
                                        <Button
                                            type="text"
                                            danger
                                            size="small"
                                            icon={<DeleteOutlined />}
                                            onClick={deleteSelectedRows}
                                            style={{ fontSize: '11px' }}
                                        >
                                            Remove Items
                                        </Button>
                                    )}
                                </div>
                                <Pagination
                                    current={pagination.pageIndex + 1}
                                    pageSize={pagination.pageSize}
                                    total={totalElements}
                                    onChange={(page, size) => setPagination({ pageIndex: page - 1, pageSize: size })}
                                    showSizeChanger
                                    size="small"
                                />
                            </div>
                        )}
                    </div>

                    {/* Table Specification Drawer */}
                    <Drawer
                        title={
                            <Space>
                                <ThunderboltOutlined style={{ color: '#722ed1' }} />
                                <span style={{ fontWeight: 600 }}>Architecture Details</span>
                            </Space>
                        }
                        placement="right"
                        width={500}
                        onClose={() => setShowInfo(false)}
                        open={showInfo}
                        extra={
                            <Button type="text" onClick={() => setShowInfo(false)} icon={<CloseOutlined />} />
                        }
                        styles={{
                            header: { borderBottom: '1px solid #f0f0f0', background: '#fafafa' },
                            body: { padding: '24px' }
                        }}
                    >
                        <div style={{ marginBottom: 32 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                                <div>
                                    <Title level={4} style={{ margin: 0 }}>{tableName}</Title>
                                    <Tag color="cyan" style={{ marginTop: 8, borderRadius: '4px' }}>Runtime: Operational</Tag>
                                </div>
                                <Button size="small" icon={<SettingOutlined />} type="text" />
                            </div>
                            <Paragraph style={{ color: '#595959', fontSize: '13px' }}>
                                {description || 'Analytical table mapping for input processing.'}
                            </Paragraph>

                            <div style={{
                                background: '#fafafa',
                                borderRadius: '8px',
                                padding: '12px',
                                border: '1px solid #f0f0f0',
                                marginTop: 20
                            }}>
                                <Descriptions column={1} size="small">
                                    <Descriptions.Item label="Generated">
                                        <Text style={{ fontSize: '12px' }}>{createdAt ? new Date(createdAt).toLocaleString() : 'System Default'}</Text>
                                    </Descriptions.Item>
                                    <Descriptions.Item label="Sync Status">
                                        <Text style={{ fontSize: '12px' }}>Active</Text>
                                    </Descriptions.Item>
                                    <Descriptions.Item label="ID">
                                        <Text code copyable style={{ fontSize: '11px' }}>{tableId}</Text>
                                    </Descriptions.Item>
                                </Descriptions>
                            </div>
                        </div>

                        <Divider orientation="left" style={{ margin: '24px 0 12px' }}>
                            <Text strong style={{ color: '#8c8c8c', fontSize: '11px', textTransform: 'uppercase' }}>Schema Definition</Text>
                        </Divider>

                        <AntTable
                            dataSource={columns}
                            columns={[
                                { title: 'Field', dataIndex: 'header', key: 'header', render: (t) => <Text strong style={{ fontSize: '12px' }}>{t}</Text> },
                                { title: 'Type', dataIndex: 'dataType', key: 'dataType', render: (t) => <Tag size="small">{t || 'string'}</Tag> },
                            ]}
                            pagination={false}
                            size="small"
                            rowKey="id"
                        />
                    </Drawer>
                </div>
            </div>

            {/* Right Section: AI Assistant Sidebar - Compact Design */}
            {aiChatVisible && (
                <div style={{
                    width: '320px',
                    background: '#fff',
                    borderLeft: '1px solid #f0f0f0',
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%',
                    boxShadow: '-4px 0 12px rgba(0,0,0,0.02)',
                    zIndex: 10
                }}>
                    <div style={{
                        padding: '12px 16px',
                        borderBottom: '1px solid #f0f0f0',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                    }}>
                        <Space>
                            <ExperimentOutlined style={{ color: '#722ed1', fontSize: '16px' }} />
                            <Text strong style={{ fontSize: '13px' }}>AI Assistant</Text>
                        </Space>
                        <Button
                            type="text"
                            size="small"
                            icon={<CloseOutlined style={{ fontSize: '12px' }} />}
                            onClick={() => setAiChatVisible(false)}
                        />
                    </div>

                    <div className="chat-scroll-view" style={{
                        flex: 1,
                        overflowY: 'auto',
                        padding: '12px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px',
                        background: '#fafafa'
                    }}>
                        {aiMessages.map((msg, idx) => (
                            <div key={idx} style={{
                                display: 'flex',
                                justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                                width: '100%'
                            }}>
                                <div style={{
                                    maxWidth: '85%',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start'
                                }}>
                                    <div style={{
                                        padding: '8px 12px',
                                        borderRadius: '4px',
                                        background: msg.role === 'user' ? '#722ed1' : '#fff',
                                        color: msg.role === 'user' ? '#fff' : '#262626',
                                        boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                                        border: msg.role === 'user' ? 'none' : '1px solid #f0f0f0',
                                        fontSize: '12px',
                                        lineHeight: 1.5,
                                    }}>
                                        {msg.content}

                                        {msg.detectedData && (
                                            <div style={{ marginTop: 8, padding: '8px', background: '#f9f0ff', borderRadius: '4px', border: '1px dashed #d3adf7' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <Text strong style={{ fontSize: '11px', color: '#531dab' }}>
                                                        {msg.detectedData.length} new records
                                                    </Text>
                                                    <Button
                                                        size="small"
                                                        type="link"
                                                        onClick={() => populateFromChat(msg.detectedData)}
                                                        style={{ fontSize: '11px', padding: 0, height: 'auto' }}
                                                    >
                                                        Populate
                                                    </Button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    <Text type="secondary" style={{ fontSize: '10px', marginTop: 2 }}>
                                        {msg.role === 'assistant' ? 'AI' : 'You'} • {msg.timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </Text>
                                </div>
                            </div>
                        ))}
                        {aiChatLoading && (
                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', padding: '4px' }}>
                                <Spin size="small" indicator={<LoadingOutlined style={{ fontSize: 12 }} spin />} />
                                <Text type="secondary" style={{ fontSize: '11px' }}>AI is thinking...</Text>
                            </div>
                        )}
                        <div ref={chatEndRef} />
                    </div>

                    <div style={{
                        padding: '12px',
                        background: '#fff',
                        borderTop: '1px solid #f0f0f0',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px'
                    }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                            <Tag
                                icon={<ThunderboltOutlined />}
                                color="purple"
                                style={{ cursor: 'pointer', margin: 0, fontSize: '10px' }}
                                onClick={() => handleAIAction('generate', 'generating records')}
                            >
                                Generate
                            </Tag>
                            <Tag
                                icon={<FileSearchOutlined />}
                                color="blue"
                                style={{ cursor: 'pointer', margin: 0, fontSize: '10px' }}
                                onClick={() => handleAIAction('summarize', 'analyzing patterns')}
                            >
                                Analyze
                            </Tag>
                            <Tag
                                icon={<BulbOutlined />}
                                color="orange"
                                style={{ cursor: 'pointer', margin: 0, fontSize: '10px' }}
                                onClick={() => handleAIAction('smart-fill', 'optimizing values')}
                            >
                                Fill
                            </Tag>
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <Input.TextArea
                                placeholder="Ask AI..."
                                size="small"
                                autoSize={{ minRows: 1, maxRows: 4 }}
                                value={aiChatInput}
                                onChange={e => setAiChatInput(e.target.value)}
                                onPressEnter={e => {
                                    if (!e.shiftKey) {
                                        e.preventDefault();
                                        handleSendChatMessage();
                                    }
                                }}
                                style={{ borderRadius: '4px', fontSize: '12px' }}
                            />
                            <Button
                                type="primary"
                                size="small"
                                icon={<SendOutlined />}
                                onClick={handleSendChatMessage}
                                loading={aiChatLoading}
                                style={{ height: 'auto', background: '#722ed1', borderColor: '#722ed1' }}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ConfigurableTable;
