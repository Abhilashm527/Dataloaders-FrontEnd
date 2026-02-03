import React, { useState } from 'react';
import { Tabs, Button, Modal, Input, Upload, message, Space } from 'antd';
import {
    PlusOutlined,
    UploadOutlined,
    DownloadOutlined,
    FileExcelOutlined,
    FilePdfOutlined
} from '@ant-design/icons';
import ConfigurableTable from './ConfigurableTable';
import { importFile, exportToExcel, exportToCSV } from '../../utils/importUtils';

const DataTableManager = () => {
    const [tables, setTables] = useState([
        {
            id: 'dt1',
            name: 'Table 1',
            columns: [
                { id: 'col-1', accessorKey: 'name', header: 'Name' },
                { id: 'col-2', accessorKey: 'email', header: 'Email' },
                { id: 'col-3', accessorKey: 'status', header: 'Status' },
            ],
            data: [
                { id: 'row-1', name: 'John Doe', email: 'john@example.com', status: 'Active' },
                { id: 'row-2', name: 'Jane Smith', email: 'jane@example.com', status: 'Inactive' },
            ],
        },
    ]);
    const [activeTableId, setActiveTableId] = useState('dt1');
    const [newTableName, setNewTableName] = useState('');
    const [isModalVisible, setIsModalVisible] = useState(false);

    const handleAddTable = () => {
        if (!newTableName.trim()) {
            message.error('Please enter a table name');
            return;
        }

        const newTable = {
            id: `dt${tables.length + 1}`,
            name: newTableName,
            columns: [
                { id: 'col-1', accessorKey: 'column1', header: 'Column 1' },
                { id: 'col-2', accessorKey: 'column2', header: 'Column 2' },
            ],
            data: [],
        };

        setTables([...tables, newTable]);
        setActiveTableId(newTable.id);
        setNewTableName('');
        setIsModalVisible(false);
        message.success(`Table "${newTableName}" created`);
    };

    const handleImportFile = async (file, tableId) => {
        try {
            const { data, columns } = await importFile(file);

            // Update the table with imported data
            setTables(prevTables =>
                prevTables.map(table =>
                    table.id === tableId
                        ? { ...table, data, columns }
                        : table
                )
            );

            message.success(`Imported ${data.length} rows from ${file.name}`);
        } catch (error) {
            message.error(`Failed to import file: ${error.message}`);
        }

        return false; // Prevent default upload behavior
    };

    const handleExport = (tableId, format = 'excel') => {
        const table = tables.find(t => t.id === tableId);
        if (!table) return;

        // Remove the 'id' field from export
        const exportData = table.data.map(row => {
            const { id, ...rest } = row;
            return rest;
        });

        if (format === 'excel') {
            exportToExcel(exportData, `${table.name}.xlsx`);
            message.success('Exported to Excel');
        } else {
            exportToCSV(exportData, `${table.name}.csv`);
            message.success('Exported to CSV');
        }
    };

    const handleTableUpdate = (tableId, updatedData) => {
        setTables(prevTables =>
            prevTables.map(table =>
                table.id === tableId
                    ? { ...table, ...updatedData }
                    : table
            )
        );
    };

    const handleDeleteTable = (tableId) => {
        const newTables = tables.filter(t => t.id !== tableId);
        setTables(newTables);

        // Set active table to first available table
        if (newTables.length > 0) {
            setActiveTableId(newTables[0].id);
        }

        message.success('Table deleted');
    };

    const tabItems = tables.map(table => ({
        key: table.id,
        label: table.name,
        children: (
            <ConfigurableTable
                tableId={table.id}
                tableName={table.name}
                initialColumns={table.columns}
                initialData={table.data}
                onUpdate={handleTableUpdate}
                onDelete={handleDeleteTable}
            />
        ),
    }));

    const tabBarExtraContent = (
        <Space>
            <Upload
                accept=".xlsx,.xls,.csv"
                showUploadList={false}
                beforeUpload={(file) => handleImportFile(file, activeTableId)}
            >
                <Button icon={<UploadOutlined />} size="small">
                    Import
                </Button>
            </Upload>

            <Button
                icon={<FileExcelOutlined />}
                onClick={() => handleExport(activeTableId, 'excel')}
                size="small"
            >
                Export Excel
            </Button>

            <Button
                icon={<DownloadOutlined />}
                onClick={() => handleExport(activeTableId, 'csv')}
                size="small"
            >
                Export CSV
            </Button>

            <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => setIsModalVisible(true)}
                size="small"
            >
                New Table
            </Button>
        </Space>
    );

    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Tabs
                activeKey={activeTableId}
                onChange={setActiveTableId}
                items={tabItems}
                tabBarExtraContent={tabBarExtraContent}
                style={{ flex: 1 }}
                tabBarStyle={{
                    margin: 0,
                    padding: '0 16px',
                    background: '#fff',
                    borderBottom: '1px solid #f0f0f0'
                }}
            />

            <Modal
                title="Create New Table"
                open={isModalVisible}
                onOk={handleAddTable}
                onCancel={() => {
                    setIsModalVisible(false);
                    setNewTableName('');
                }}
                okText="Create"
            >
                <Input
                    placeholder="Enter table name"
                    value={newTableName}
                    onChange={(e) => setNewTableName(e.target.value)}
                    onPressEnter={handleAddTable}
                    autoFocus
                />
            </Modal>
        </div>
    );
};

export default DataTableManager;
