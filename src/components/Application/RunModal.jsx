import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, Typography, message } from 'antd';

const { Text } = Typography;

const RunModal = ({ visible, onCancel, onRun, version }) => {
    const [form] = Form.useForm();

    useEffect(() => {
        if (visible && version) {
            form.resetFields();
            // Set default values
            form.setFieldsValue({
                runName: `Run ${version.deployName || version.jobName || 'Job'} - ${new Date().toLocaleString()}`,
            });
        }
    }, [visible, version, form]);

    const handleOk = async () => {
        try {
            const values = await form.validateFields();

            const runPayload = {
                runName: values.runName,
                deployId: version.id, // Assuming version.id is the deployId for deployed items
                jobId: version.jobId
            };

            onRun(runPayload);
        } catch (error) {
            console.error('Validation failed:', error);
        }
    };

    return (
        <Modal
            title="Run Manual Job"
            open={visible}
            onOk={handleOk}
            onCancel={onCancel}
            okText="Run"
            width={500}
        >
            <Form
                form={form}
                layout="vertical"
            >
                <div style={{ marginBottom: 16 }}>
                    <Text type="secondary">
                        You are about to manually trigger a run for <strong>{version?.deployName || version?.jobName}</strong>.
                    </Text>
                </div>

                <Form.Item
                    name="runName"
                    label="Run Name"
                    rules={[{ required: true, message: 'Please enter a run name' }]}
                >
                    <Input placeholder="Enter run name" />
                </Form.Item>
            </Form>
        </Modal>
    );
};

export default RunModal;
