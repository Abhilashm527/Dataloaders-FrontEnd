import React, { useState, useEffect } from 'react';
import { Input, Button, Select, Typography } from 'antd';

const { Text } = Typography;
const { Option } = Select;

const CronBuilder = ({ value, onChange }) => {
    const [cronFreq, setCronFreq] = useState('day');
    const [cronMonthVal, setCronMonthVal] = useState(['*']);
    const [cronDayVal, setCronDayVal] = useState(['*']);
    const [cronHourVal, setCronHourVal] = useState(['*']);
    const [cronMinuteVal, setCronMinuteVal] = useState(['*']);
    const [cronSecondVal, setCronSecondVal] = useState(['0']);

    // Range input states
    const [monthRange, setMonthRange] = useState('');
    const [dayRange, setDayRange] = useState('');
    const [hourRange, setHourRange] = useState('');
    const [minuteRange, setMinuteRange] = useState('');
    const [secondRange, setSecondRange] = useState('');

    // Helper for multi-select with '*' exclusivity
    const handleMultiSelectChange = (values, setFn, setRangeFn) => {
        setRangeFn(''); // Clear range when using select
        if (!values.length) {
            setFn(['*']);
            return;
        }
        if (values[values.length - 1] === '*') {
            setFn(['*']);
        } else {
            setFn(values.filter(v => v !== '*'));
        }
    };

    // Helper for range input
    const handleRangeChange = (val, setRangeFn, setSelectFn) => {
        setRangeFn(val);
        if (val) {
            setSelectFn([]); // Clear select when using range
        }
    };

    // Format value for cron (either from select or range)
    const formatCronValue = (selectVal, rangeVal) => {
        if (rangeVal) return rangeVal;
        return Array.isArray(selectVal) ? selectVal.join(',') : selectVal;
    };

    // Generate human-readable description
    const getDescription = () => {
        const parts = [];

        // Frequency
        const secVal = formatCronValue(cronSecondVal, secondRange);
        const minVal = formatCronValue(cronMinuteVal, minuteRange);
        const hourVal = formatCronValue(cronHourVal, hourRange);

        if (secVal === '*' && minVal === '*' && hourVal === '*') {
            parts.push('every second');
        } else if (minVal === '*' && hourVal === '*') {
            parts.push('every minute');
        } else if (hourVal === '*') {
            if (minVal !== '*') {
                parts.push(`every hour at minute ${minVal}`);
            } else {
                parts.push('every hour'); // Added for clarity if only hour is '*'
            }
        } else {
            // Handle specific hour and minute, or ranges
            const formattedHour = hourVal; // Assuming hourVal is already formatted
            const formattedMinute = minVal !== '*' ? minVal : '00';
            parts.push(`at ${formattedHour}:${formattedMinute}`);
        }

        // Days
        if (cronFreq !== 'day') {
            const dayVal = formatCronValue(cronDayVal, dayRange);
            if (dayVal !== '*') {
                parts.push(`on day ${dayVal}`);
            }
        }

        // Months
        if (cronFreq === 'year') {
            const monthVal = formatCronValue(cronMonthVal, monthRange);
            if (monthVal !== '*') {
                // Convert month numbers to names for description if not a range
                if (!monthRange && Array.isArray(cronMonthVal) && cronMonthVal.every(v => v !== '*')) {
                    const monthNames = cronMonthVal.map(m => new Date(0, parseInt(m) - 1).toLocaleString('default', { month: 'long' }));
                    parts.push(`in ${monthNames.join(', ')}`);
                } else {
                    parts.push(`in month ${monthVal}`);
                }
            }
        }

        return `Scheduler will run ${parts.join(', ')}.`;
    };

    // Generate cron expression from selections
    useEffect(() => {
        let second = formatCronValue(cronSecondVal, secondRange);
        let minute = formatCronValue(cronMinuteVal, minuteRange);
        let hour = formatCronValue(cronHourVal, hourRange);
        let day = formatCronValue(cronDayVal, dayRange);
        let month = formatCronValue(cronMonthVal, monthRange);
        let weekDay = '*';

        // Logic to enforce constraints based on frequency
        if (cronFreq === 'day') {
            month = '*';
            day = '*';
        } else if (cronFreq === 'month') {
            month = '*';
        }

        // Construct the cron string (6 fields)
        const cron = `${second} ${minute} ${hour} ${day} ${month} ${weekDay}`;

        if (cron !== value) {
            onChange(cron);
        }
    }, [cronFreq, cronMonthVal, cronDayVal, cronHourVal, cronMinuteVal, cronSecondVal,
        monthRange, dayRange, hourRange, minuteRange, secondRange, value, onChange]);

    const handleClear = () => {
        onChange('0 * * * * *');
        setCronFreq('day');
        setCronMonthVal(['*']);
        setCronDayVal(['*']);
        setCronHourVal(['*']);
        setCronMinuteVal(['*']);
        setCronSecondVal(['0']);
        setMonthRange('');
        setDayRange('');
        setHourRange('');
        setMinuteRange('');
        setSecondRange('');
    };

    return (
        <div style={{ gridColumn: '1 / -1' }}>
            <Text style={{ display: 'block', marginBottom: 16 }}>Run Interval</Text>

            {/* Builder Controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
                <Text>Every</Text>
                <Select
                    value={cronFreq}
                    onChange={setCronFreq}
                    style={{ width: 80 }}
                >
                    <Option value="day">Day</Option>
                    <Option value="month">Month</Option>
                    <Option value="year">Year</Option>
                </Select>

                <Text>in</Text>
                {monthRange ? (
                    <Input
                        value={monthRange}
                        onChange={(e) => handleRangeChange(e.target.value, setMonthRange, setCronMonthVal)}
                        placeholder="e.g., 1-6"
                        style={{ width: 100 }}
                        disabled={cronFreq !== 'year'}
                    />
                ) : (
                    <Select
                        mode="multiple"
                        value={cronMonthVal}
                        onChange={(vals) => handleMultiSelectChange(vals, setCronMonthVal, setMonthRange)}
                        style={{ minWidth: 100 }}
                        disabled={cronFreq !== 'year'}
                        dropdownRender={(menu) => (
                            <>
                                {menu}
                                <div style={{ padding: 8, borderTop: '1px solid #f0f0f0' }}>
                                    <Button
                                        type="link"
                                        onClick={() => handleRangeChange('1-12', setMonthRange, setCronMonthVal)}
                                    >
                                        Use range input
                                    </Button>
                                </div>
                            </>
                        )}
                    >
                        <Option value="*">Every Month</Option>
                        {Array.from({ length: 12 }, (_, i) => (
                            <Option key={i + 1} value={(i + 1).toString()}>{new Date(0, i).toLocaleString('default', { month: 'short' })}</Option>
                        ))}
                    </Select>
                )}

                <Text>on</Text>
                {dayRange ? (
                    <Input
                        value={dayRange}
                        onChange={(e) => handleRangeChange(e.target.value, setDayRange, setCronDayVal)}
                        placeholder="e.g., 1-10"
                        style={{ width: 100 }}
                        disabled={cronFreq === 'day'}
                    />
                ) : (
                    <Select
                        mode="multiple"
                        value={cronDayVal}
                        onChange={(vals) => handleMultiSelectChange(vals, setCronDayVal, setDayRange)}
                        style={{ minWidth: 100 }}
                        disabled={cronFreq === 'day'}
                        dropdownRender={(menu) => (
                            <>
                                {menu}
                                <div style={{ padding: 8, borderTop: '1px solid #f0f0f0' }}>
                                    <Button
                                        type="link"
                                        onClick={() => handleRangeChange('1-31', setDayRange, setCronDayVal)}
                                    >
                                        Use range input
                                    </Button>
                                </div>
                            </>
                        )}
                    >
                        <Option value="*">Every Day</Option>
                        {Array.from({ length: 31 }, (_, i) => (
                            <Option key={i + 1} value={(i + 1).toString()}>{i + 1}</Option>
                        ))}
                    </Select>
                )}

                <Text>at</Text>
                {hourRange ? (
                    <Input
                        value={hourRange}
                        onChange={(e) => handleRangeChange(e.target.value, setHourRange, setCronHourVal)}
                        placeholder="e.g., 9-17"
                        style={{ width: 100 }}
                    />
                ) : (
                    <Select
                        mode="multiple"
                        value={cronHourVal}
                        onChange={(vals) => handleMultiSelectChange(vals, setCronHourVal, setHourRange)}
                        style={{ minWidth: 100 }}
                        dropdownRender={(menu) => (
                            <>
                                {menu}
                                <div style={{ padding: 8, borderTop: '1px solid #f0f0f0' }}>
                                    <Button
                                        type="link"
                                        onClick={() => handleRangeChange('0-23', setHourRange, setCronHourVal)}
                                    >
                                        Use range input
                                    </Button>
                                </div>
                            </>
                        )}
                    >
                        <Option value="*">Every Hour</Option>
                        {Array.from({ length: 24 }, (_, i) => (
                            <Option key={i} value={i.toString()}>{i.toString().padStart(2, '0')}</Option>
                        ))}
                    </Select>
                )}

                <Text>:</Text>
                {minuteRange ? (
                    <Input
                        value={minuteRange}
                        onChange={(e) => handleRangeChange(e.target.value, setMinuteRange, setCronMinuteVal)}
                        placeholder="e.g., 0-30"
                        style={{ width: 100 }}
                    />
                ) : (
                    <Select
                        mode="multiple"
                        value={cronMinuteVal}
                        onChange={(vals) => handleMultiSelectChange(vals, setCronMinuteVal, setMinuteRange)}
                        style={{ minWidth: 100 }}
                        dropdownRender={(menu) => (
                            <>
                                {menu}
                                <div style={{ padding: 8, borderTop: '1px solid #f0f0f0' }}>
                                    <Button
                                        type="link"
                                        onClick={() => handleRangeChange('0-59', setMinuteRange, setCronMinuteVal)}
                                    >
                                        Use range input
                                    </Button>
                                </div>
                            </>
                        )}
                    >
                        <Option value="*">Every Min</Option>
                        {Array.from({ length: 60 }, (_, i) => (
                            <Option key={i} value={i.toString()}>{i.toString().padStart(2, '0')}</Option>
                        ))}
                    </Select>
                )}

                <Text>:</Text>
                {secondRange ? (
                    <Input
                        value={secondRange}
                        onChange={(e) => handleRangeChange(e.target.value, setSecondRange, setCronSecondVal)}
                        placeholder="e.g., 0-30"
                        style={{ width: 100 }}
                    />
                ) : (
                    <Select
                        mode="multiple"
                        value={cronSecondVal}
                        onChange={(vals) => handleMultiSelectChange(vals, setCronSecondVal, setSecondRange)}
                        style={{ minWidth: 100 }}
                        dropdownRender={(menu) => (
                            <>
                                {menu}
                                <div style={{ padding: 8, borderTop: '1px solid #f0f0f0' }}>
                                    <Button
                                        type="link"
                                        onClick={() => handleRangeChange('0-59', setSecondRange, setCronSecondVal)}
                                    >
                                        Use range input
                                    </Button>
                                </div>
                            </>
                        )}
                    >
                        <Option value="*">Every Sec</Option>
                        {Array.from({ length: 60 }, (_, i) => (
                            <Option key={i} value={i.toString()}>{i.toString().padStart(2, '0')}</Option>
                        ))}
                    </Select>
                )}

                <Button danger onClick={handleClear}>Clear</Button>
            </div>

            {/* Human-readable description */}
            <div style={{
                padding: '12px 16px',
                backgroundColor: '#e6f4ff',
                borderRadius: '4px',
                border: '1px solid #91caff'
            }}>
                <Text style={{ color: '#0958d9' }}>{getDescription()}</Text>
            </div>
        </div>
    );
};

export default CronBuilder;
