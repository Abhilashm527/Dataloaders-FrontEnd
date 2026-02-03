import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, Radio, Switch, Space, Typography, message } from 'antd';
import CronBuilder from '../Common/CronBuilder';

const { Text } = Typography;

const DeployModal = ({ visible, onCancel, onDeploy, version }) => {
    const [form] = Form.useForm();
    const [scheduleEnabled, setScheduleEnabled] = useState(false);
    const [cronExpression, setCronExpression] = useState('0 0 0 * * ?');

    useEffect(() => {
        if (visible && version) {
            form.resetFields();
            // Set default values
            form.setFieldsValue({
                deployName: `Deploy ${version.jobName || 'Job'} ${version.publishedVersion || 'v1.0'}`,
                schedule: false,
                active: true
            });
            setScheduleEnabled(false);
            setCronExpression('0 0 0 * * ?');
        }
    }, [visible, version, form]);

    const handleOk = async () => {
        try {
            const values = await form.validateFields();

            const deployPayload = {
                deployName: values.deployName,
                jobId: version.jobId,
                parentId: version.parentJobId,
                manualRun: !values.schedule, // True if not scheduled (Run Manually)
                schedule: values.schedule,
                scheduleExpression: values.schedule ? cronExpression : null,
                active: true // Default to true
            };

            onDeploy(deployPayload);
        } catch (error) {
            console.error('Validation failed:', error);
        }
    };

    return (
        <Modal
            title={`Deploy Version ${version?.publishedVersion || ''}`}
            open={visible}
            onOk={handleOk}
            onCancel={onCancel}
            okText="Deploy"
            width={600}
        >
            <Form
                form={form}
                layout="vertical"
                initialValues={{ schedule: false }}
            >
                <Form.Item
                    name="deployName"
                    label="Deploy Name"
                    rules={[{ required: true, message: 'Please enter a deploy name' }]}
                >
                    <Input placeholder="Enter deploy name" />
                </Form.Item>

                <Form.Item
                    name="schedule"
                    label="Schedule Deployment"
                >
                    <Radio.Group onChange={(e) => setScheduleEnabled(e.target.value)}>
                        <Radio value={false}>No (Run Manually)</Radio>
                        <Radio value={true}>Yes (Schedule)</Radio>
                    </Radio.Group>
                </Form.Item>

                {scheduleEnabled && (
                    <Form.Item label="Schedule Configuration">
                        <CronBuilder
                            value={cronExpression}
                            onChange={setCronExpression}
                        />
                    </Form.Item>
                )}
            </Form>
        </Modal>
    );
};

export default DeployModal;
