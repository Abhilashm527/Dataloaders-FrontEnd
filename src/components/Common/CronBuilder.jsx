import React, { useState, useEffect } from 'react';
import { Tabs, Radio, Checkbox, InputNumber, Space, Typography, Select, Row, Col } from 'antd';

const { Text } = Typography;
const { Option } = Select;

const CronBuilder = ({ value, onChange }) => {
    const [activeTab, setActiveTab] = useState('minutes');
    const [state, setState] = useState({
        minutes: { type: 'every', value: '*' }, // type: every, interval, specific, range
        hours: { type: 'every', value: '*' },
        dayOfMonth: { type: 'every', value: '*' },
        month: { type: 'every', value: '*' },
        dayOfWeek: { type: 'every', value: '?' },
        year: { type: 'every', value: '*' }
    });

    // Helper to parse cron string to state
    useEffect(() => {
        if (value) {
            const parts = value.split(' ');
            if (parts.length >= 6) {
                // S M H D M W [Y]
                const parseField = (val, defaultVal = '*') => {
                    if (val === '*') return { type: 'every', value: '*' };
                    if (val === '?') return { type: 'every', value: '?' };
                    if (val.includes('/')) return { type: 'interval', value: val };
                    if (val.includes('-')) return { type: 'range', value: val };
                    if (val.includes(',')) return { type: 'specific', value: val };
                    return { type: 'specific', value: val }; // Single value is specific
                };

                setState({
                    minutes: parseField(parts[1]),
                    hours: parseField(parts[2]),
                    dayOfMonth: parseField(parts[3]),
                    month: parseField(parts[4]),
                    dayOfWeek: parseField(parts[5]),
                    year: parts[6] ? parseField(parts[6]) : { type: 'every', value: '*' }
                });
            }
        }
    }, []);

    const updateState = (field, type, val) => {
        const newState = {
            ...state,
            [field]: { type, value: val }
        };
        setState(newState);

        // Construct Cron
        // If specific or range is selected for DayOfWeek, DayOfMonth must be ?
        // If specific or range is selected for DayOfMonth, DayOfWeek must be ?
        // This logic is complex in Quartz, we'll do a best effort auto-correction for the string output

        let dom = newState.dayOfMonth.value;
        let dow = newState.dayOfWeek.value;

        if (field === 'dayOfWeek' && type !== 'every' && type !== 'question') {
            dom = '?';
            newState.dayOfMonth = { type: 'question', value: '?' };
        } else if (field === 'dayOfMonth' && type !== 'every' && type !== 'question') {
            dow = '?';
            newState.dayOfWeek = { type: 'question', value: '?' };
        }

        // Generate string
        const parts = [
            '0', // Seconds
            newState.minutes.value,
            newState.hours.value,
            dom,
            newState.month.value,
            dow
        ];

        // Add year if it's not *
        if (newState.year.value !== '*') {
            parts.push(newState.year.value);
        }

        onChange(parts.join(' '));
    };

    const renderRangePicker = (field, min, max, label) => {
        const currentVal = state[field].value.includes('-') ? state[field].value : `${min}-${min + 1}`;
        const [start, end] = currentVal.split('-').map(Number);

        return (
            <Space>
                <Text>{label} From</Text>
                <InputNumber
                    min={min} max={max}
                    value={start || min}
                    onChange={v => updateState(field, 'range', `${v}-${end}`)}
                />
                <Text>To</Text>
                <InputNumber
                    min={min} max={max}
                    value={end || min + 1}
                    onChange={v => updateState(field, 'range', `${start}-${v}`)}
                />
            </Space>
        );
    };

    const renderMinutes = () => (
        <Space direction="vertical">
            <Radio.Group value={state.minutes.type} onChange={e => updateState('minutes', e.target.value, e.target.value === 'every' ? '*' : (e.target.value === 'interval' ? '0/1' : (e.target.value === 'range' ? '0-1' : '0')))}>
                <Radio value="every">Every Minute</Radio>
                <Radio value="interval">Every X Minutes</Radio>
                <Radio value="range">Range of Minutes</Radio>
                <Radio value="specific">Specific Minutes</Radio>
            </Radio.Group>

            {state.minutes.type === 'interval' && (
                <Space>
                    <Text>Every</Text>
                    <InputNumber min={1} max={59} value={parseInt(state.minutes.value.split('/')[1]) || 1} onChange={v => updateState('minutes', 'interval', `0/${v}`)} />
                    <Text>minute(s)</Text>
                </Space>
            )}

            {state.minutes.type === 'range' && renderRangePicker('minutes', 0, 59, 'Minute')}

            {state.minutes.type === 'specific' && (
                <Select
                    mode="multiple"
                    style={{ width: '100%', minWidth: 200 }}
                    placeholder="Select minutes"
                    value={state.minutes.value.split(',').filter(v => v !== '*').map(Number)}
                    onChange={vals => updateState('minutes', 'specific', vals.length ? vals.join(',') : '0')}
                >
                    {Array.from({ length: 60 }, (_, i) => <Option key={i} value={i}>{i}</Option>)}
                </Select>
            )}
        </Space>
    );

    const renderHours = () => (
        <Space direction="vertical">
            <Radio.Group value={state.hours.type} onChange={e => updateState('hours', e.target.value, e.target.value === 'every' ? '*' : (e.target.value === 'interval' ? '0/1' : (e.target.value === 'range' ? '0-1' : '0')))}>
                <Radio value="every">Every Hour</Radio>
                <Radio value="interval">Every X Hours</Radio>
                <Radio value="range">Range of Hours</Radio>
                <Radio value="specific">Specific Hours</Radio>
            </Radio.Group>

            {state.hours.type === 'interval' && (
                <Space>
                    <Text>Every</Text>
                    <InputNumber min={1} max={23} value={parseInt(state.hours.value.split('/')[1]) || 1} onChange={v => updateState('hours', 'interval', `0/${v}`)} />
                    <Text>hour(s)</Text>
                </Space>
            )}

            {state.hours.type === 'range' && renderRangePicker('hours', 0, 23, 'Hour')}

            {state.hours.type === 'specific' && (
                <Select
                    mode="multiple"
                    style={{ width: '100%', minWidth: 200 }}
                    placeholder="Select hours"
                    value={state.hours.value.split(',').filter(v => v !== '*').map(Number)}
                    onChange={vals => updateState('hours', 'specific', vals.length ? vals.join(',') : '0')}
                >
                    {Array.from({ length: 24 }, (_, i) => <Option key={i} value={i}>{i}</Option>)}
                </Select>
            )}
        </Space>
    );

    const renderDay = () => (
        <Space direction="vertical">
            <Radio.Group value={state.dayOfMonth.type} onChange={e => updateState('dayOfMonth', e.target.value, e.target.value === 'every' ? '*' : (e.target.value === 'interval' ? '1/1' : (e.target.value === 'range' ? '1-2' : '1')))}>
                <Radio value="every">Every Day</Radio>
                <Radio value="interval">Every X Days</Radio>
                <Radio value="range">Range of Days</Radio>
                <Radio value="specific">Specific Days</Radio>
                <Radio value="last">Last Day of Month</Radio>
            </Radio.Group>

            {state.dayOfMonth.type === 'interval' && (
                <Space>
                    <Text>Every</Text>
                    <InputNumber min={1} max={31} value={parseInt(state.dayOfMonth.value.split('/')[1]) || 1} onChange={v => updateState('dayOfMonth', 'interval', `1/${v}`)} />
                    <Text>day(s)</Text>
                </Space>
            )}

            {state.dayOfMonth.type === 'range' && renderRangePicker('dayOfMonth', 1, 31, 'Day')}

            {state.dayOfMonth.type === 'specific' && (
                <Select
                    mode="multiple"
                    style={{ width: '100%', minWidth: 200 }}
                    placeholder="Select days"
                    value={state.dayOfMonth.value.split(',').filter(v => v !== '*' && v !== '?').map(Number)}
                    onChange={vals => updateState('dayOfMonth', 'specific', vals.length ? vals.join(',') : '1')}
                >
                    {Array.from({ length: 31 }, (_, i) => <Option key={i + 1} value={i + 1}>{i + 1}</Option>)}
                </Select>
            )}

            {state.dayOfMonth.type === 'last' && (
                <Text type="secondary">Runs on the last day of the month (L)</Text>
            )}
        </Space>
    );

    const renderMonth = () => (
        <Space direction="vertical">
            <Radio.Group value={state.month.type} onChange={e => updateState('month', e.target.value, e.target.value === 'every' ? '*' : (e.target.value === 'range' ? '1-2' : '1'))}>
                <Radio value="every">Every Month</Radio>
                <Radio value="range">Range of Months</Radio>
                <Radio value="specific">Specific Months</Radio>
            </Radio.Group>

            {state.month.type === 'range' && renderRangePicker('month', 1, 12, 'Month')}

            {
                state.month.type === 'specific' && (
                    <Select
                        mode="multiple"
                        style={{ width: '100%', minWidth: 200 }}
                        placeholder="Select months"
                        value={state.month.value.split(',').filter(v => v !== '*').map(v => isNaN(v) ? v : parseInt(v))}
                        onChange={vals => updateState('month', 'specific', vals.length ? vals.join(',') : '1')}
                    >
                        {['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'].map((m, i) => (
                            <Option key={i + 1} value={i + 1}>{m}</Option>
                        ))}
                    </Select>
                )
            }
        </Space >
    );

    const renderWeek = () => (
        <Space direction="vertical">
            <Radio.Group value={state.dayOfWeek.type} onChange={e => updateState('dayOfWeek', e.target.value, e.target.value === 'every' ? '*' : (e.target.value === 'range' ? 'MON-FRI' : 'MON'))}>
                <Radio value="every">Every Day</Radio>
                <Radio value="range">Range of Days</Radio>
                <Radio value="specific">Specific Days</Radio>
            </Radio.Group>

            {
                state.dayOfWeek.type === 'range' && (
                    <Space>
                        <Text>From</Text>
                        <Select
                            value={state.dayOfWeek.value.includes('-') ? state.dayOfWeek.value.split('-')[0] : 'MON'}
                            onChange={v => updateState('dayOfWeek', 'range', `${v}-${state.dayOfWeek.value.split('-')[1] || 'FRI'}`)}
                            style={{ width: 100 }}
                        >
                            {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(d => <Option key={d} value={d}>{d}</Option>)}
                        </Select>
                        <Text>To</Text>
                        <Select
                            value={state.dayOfWeek.value.includes('-') ? state.dayOfWeek.value.split('-')[1] : 'FRI'}
                            onChange={v => updateState('dayOfWeek', 'range', `${state.dayOfWeek.value.split('-')[0] || 'MON'}-${v}`)}
                            style={{ width: 100 }}
                        >
                            {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(d => <Option key={d} value={d}>{d}</Option>)}
                        </Select>
                    </Space>
                )
            }

            {
                state.dayOfWeek.type === 'specific' && (
                    <Select
                        mode="multiple"
                        style={{ width: '100%', minWidth: 200 }}
                        placeholder="Select days"
                        value={state.dayOfWeek.value.split(',').filter(v => v !== '*' && v !== '?')}
                        onChange={vals => updateState('dayOfWeek', 'specific', vals.length ? vals.join(',') : 'MON')}
                    >
                        {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(d => <Option key={d} value={d}>{d}</Option>)}
                    </Select>
                )
            }
        </Space >
    );

    const renderYear = () => (
        <Space direction="vertical">
            <Radio.Group value={state.year.type} onChange={e => updateState('year', e.target.value, e.target.value === 'every' ? '*' : (e.target.value === 'range' ? '2025-2026' : '2025'))}>
                <Radio value="every">Every Year</Radio>
                <Radio value="range">Range of Years</Radio>
                <Radio value="specific">Specific Years</Radio>
            </Radio.Group>

            {state.year.type === 'range' && renderRangePicker('year', 2024, 2099, 'Year')}

            {state.year.type === 'specific' && (
                <Select
                    mode="multiple"
                    style={{ width: '100%', minWidth: 200 }}
                    placeholder="Select years"
                    value={state.year.value.split(',').filter(v => v !== '*').map(Number)}
                    onChange={vals => updateState('year', 'specific', vals.length ? vals.join(',') : '2025')}
                >
                    {Array.from({ length: 10 }, (_, i) => <Option key={i} value={2025 + i}>{2025 + i}</Option>)}
                </Select>
            )}
        </Space>
    );

    return (
        <div style={{ border: '1px solid #d9d9d9', borderRadius: 6, padding: 16, background: '#fafafa' }}>
            <Tabs
                activeKey={activeTab}
                onChange={setActiveTab}
                type="card"
                size="small"
                items={[
                    { key: 'minutes', label: 'Minutes', children: renderMinutes() },
                    { key: 'hours', label: 'Hours', children: renderHours() },
                    { key: 'dayOfMonth', label: 'Day', children: renderDay() },
                    { key: 'month', label: 'Month', children: renderMonth() },
                    { key: 'dayOfWeek', label: 'Week', children: renderWeek() },
                    { key: 'year', label: 'Year', children: renderYear() }
                ]}
            />
            <div style={{ marginTop: 16, padding: '8px', background: '#fff', border: '1px solid #eee', borderRadius: 4 }}>
                <Text type="secondary" style={{ fontSize: 12 }}>Expression: </Text>
                <Text code>{`0 ${state.minutes.value} ${state.hours.value} ${state.dayOfMonth.value} ${state.month.value} ${state.dayOfWeek.value}${state.year.value !== '*' ? ' ' + state.year.value : ''}`}</Text>
            </div>
        </div>
    );
};

export default CronBuilder;
