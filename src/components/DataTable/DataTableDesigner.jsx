import React, { useEffect } from 'react';
import { Form, Input, Select, Switch, Button, Card, Space, Typography, Row, Col } from 'antd';
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;

const DataTableDesigner = ({ onSave, onCancel, loading }) => {
    const [form] = Form.useForm();

    const handleFinish = (values) => {
        // Transform values if necessary
        const formattedValues = {
            ...values,
            columns: values.columns?.map(col => ({
                ...col,
                required: col.required || false,
                defaultValue: col.defaultValue === '' ? null : col.defaultValue
            })) || []
        };
        onSave(formattedValues);
    };

    const columns = [
        {
            title: 'Name',
            dataIndex: 'name',
            key: 'name',
            width: '20%',
            render: (text, record, index) => (
                <Form.Item
                    name={[index, 'name']}
                    style={{ margin: 0 }}
                    rules={[{ required: true, message: 'Req' }]}
                >
                    <Input placeholder="Name" size="small" />
                </Form.Item>
            )
        },
        {
            title: 'Type',
            dataIndex: 'dataType',
            key: 'dataType',
            width: '15%',
            render: (text, record, index) => (
                <Form.Item
                    name={[index, 'dataType']}
                    style={{ margin: 0 }}
                    initialValue="string"
                >
                    <Select size="small">
                        <Option value="string">String</Option>
                        <Option value="number">Number</Option>
                        <Option value="boolean">Bool</Option>
                        <Option value="array">Array</Option>
                        <Option value="object">Object</Option>
                        <Option value="date">Date</Option>
                    </Select>
                </Form.Item>
            )
        },
        {
            title: 'Description',
            dataIndex: 'description',
            key: 'description',
            width: '25%',
            render: (text, record, index) => (
                <Form.Item
                    name={[index, 'description']}
                    style={{ margin: 0 }}
                >
                    <Input placeholder="Description" size="small" />
                </Form.Item>
            )
        },
        {
            title: 'Default',
            dataIndex: 'defaultValue',
            key: 'defaultValue',
            width: '20%',
            render: (text, record, index) => (
                <Form.Item
                    name={[index, 'defaultValue']}
                    style={{ margin: 0 }}
                >
                    <Input placeholder="Default" size="small" />
                </Form.Item>
            )
        },
        {
            title: 'Req',
            dataIndex: 'required',
            key: 'required',
            width: '10%',
            align: 'center',
            render: (text, record, index) => (
                <Form.Item
                    name={[index, 'required']}
                    valuePropName="checked"
                    style={{ margin: 0 }}
                >
                    <Switch size="small" />
                </Form.Item>
            )
        },
        {
            title: '',
            key: 'action',
            width: '10%',
            render: (text, record, index, remove) => (
                <MinusCircleOutlined
                    onClick={() => remove(index)}
                    style={{ color: '#ff4d4f', cursor: 'pointer' }}
                />
            )
        }
    ];

    return (
        <div style={{ padding: '0 24px 24px 24px' }}>
            <Form
                form={form}
                layout="vertical"
                onFinish={handleFinish}
                initialValues={{
                    columns: [
                        { name: 'id', dataType: 'string', required: true, description: 'Unique identifier' },
                        { name: 'createdAt', dataType: 'date', required: true, description: 'Creation timestamp' }
                    ]
                }}
                autoComplete="off"
            >
                <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                    <Card size="small" title="Table Details" bordered={false} style={{ boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}>
                        <Row gutter={16}>
                            <Col span={12}>
                                <Form.Item
                                    name="tableName"
                                    label="Table Name"
                                    rules={[{ required: true, message: 'Please enter a table name' }]}
                                    style={{ marginBottom: 12 }}
                                >
                                    <Input placeholder="e.g. Products" />
                                </Form.Item>
                            </Col>
                            <Col span={12}>
                                <Form.Item
                                    name="description"
                                    label="Description"
                                    style={{ marginBottom: 12 }}
                                >
                                    <Input placeholder="Purpose of this table" />
                                </Form.Item>
                            </Col>
                        </Row>
                    </Card>

                    <Card
                        size="small"
                        title="Columns"
                        bordered={false}
                        style={{ boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}
                        extra={
                            <Button type="primary" onClick={() => form.submit()} loading={loading}>
                                Create Table
                            </Button>
                        }
                    >
                        <Form.List name="columns">
                            {(fields, { add, remove }) => (
                                <>
                                    <div style={{ marginBottom: 16 }}>
                                        <div style={{ display: 'flex', borderBottom: '1px solid #f0f0f0', paddingBottom: 8, marginBottom: 8, fontWeight: 500, color: '#8c8c8c' }}>
                                            <div style={{ width: '20%' }}>Name</div>
                                            <div style={{ width: '15%' }}>Type</div>
                                            <div style={{ width: '25%' }}>Description</div>
                                            <div style={{ width: '20%' }}>Default</div>
                                            <div style={{ width: '10%', textAlign: 'center' }}>Req</div>
                                            <div style={{ width: '10%' }}></div>
                                        </div>
                                        {fields.map(({ key, name, ...restField }, index) => (
                                            <div key={key} style={{ display: 'flex', alignItems: 'flex-start', marginBottom: 8, gap: 8 }}>
                                                <div style={{ width: '20%' }}>
                                                    <Form.Item
                                                        {...restField}
                                                        name={[name, 'name']}
                                                        rules={[{ required: true, message: 'Required' }]}
                                                        style={{ margin: 0 }}
                                                    >
                                                        <Input placeholder="Name" />
                                                    </Form.Item>
                                                </div>
                                                <div style={{ width: '15%' }}>
                                                    <Form.Item
                                                        {...restField}
                                                        name={[name, 'dataType']}
                                                        style={{ margin: 0 }}
                                                        initialValue="string"
                                                    >
                                                        <Select>
                                                            <Option value="string">String</Option>
                                                            <Option value="number">Number</Option>
                                                            <Option value="boolean">Bool</Option>
                                                            <Option value="array">Array</Option>
                                                            <Option value="object">Object</Option>
                                                            <Option value="date">Date</Option>
                                                        </Select>
                                                    </Form.Item>
                                                </div>
                                                <div style={{ width: '25%' }}>
                                                    <Form.Item
                                                        {...restField}
                                                        name={[name, 'description']}
                                                        style={{ margin: 0 }}
                                                    >
                                                        <Input placeholder="Desc" />
                                                    </Form.Item>
                                                </div>
                                                <div style={{ width: '20%' }}>
                                                    <Form.Item
                                                        {...restField}
                                                        name={[name, 'defaultValue']}
                                                        style={{ margin: 0 }}
                                                    >
                                                        <Input placeholder="Default" />
                                                    </Form.Item>
                                                </div>
                                                <div style={{ width: '10%', display: 'flex', justifyContent: 'center', paddingTop: 4 }}>
                                                    <Form.Item
                                                        {...restField}
                                                        name={[name, 'required']}
                                                        valuePropName="checked"
                                                        style={{ margin: 0 }}
                                                    >
                                                        <Switch size="small" />
                                                    </Form.Item>
                                                </div>
                                                <div style={{ width: '10%', paddingTop: 4, paddingLeft: 8 }}>
                                                    <MinusCircleOutlined
                                                        onClick={() => remove(name)}
                                                        style={{ color: '#ff4d4f', cursor: 'pointer' }}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                                        Add Column
                                    </Button>
                                </>
                            )}
                        </Form.List>
                    </Card>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                        <Button onClick={onCancel}>Cancel</Button>
                    </div>
                </Space>
            </Form>
        </div>
    );
};

export default DataTableDesigner;
