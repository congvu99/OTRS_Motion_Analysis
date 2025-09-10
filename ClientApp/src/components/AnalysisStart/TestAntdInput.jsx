import React, { useState } from "react";
import { Card, Button } from "antd";
import { AntdInput } from "./AntdInput";
import { AntdSelect } from "./AntdSelect";
import { AntdDatePicker } from "./AntdDatePicker";
import { AntdSwitch } from "./AntdSwitch";

export const TestAntdInput = () => {
  const initData = {
    value: "test@email.com",
    selectValue: "2",
    dateValue: "01/01/2024",
    switchValue: "active"
  };

  const [value, setValue] = useState(initData.value);
  const [selectValue, setSelectValue] = useState(initData.selectValue);
  const [dateValue, setDateValue] = useState(initData.dateValue);
  const [errors, setErrors] = useState([]);
  const [selectErrors, setSelectErrors] = useState([]);
  const [dateErrors, setDateErrors] = useState([]);
  const [showJson, setShowJson] = useState(false);
  const [switchValue, setSwitchValue] = useState(initData.switchValue);

  const selectOptions = [
    { label: "Option 1", value: "1" },
    { label: "Option 2", value: "2" },
    { label: "Option 3", value: "3" },
  ];

  const validate = () => {
    const newErrors = [];
    const newSelectErrors = [];
    const newDateErrors = [];
    if (!value) newErrors.push("Vui lòng nhập");
    if (value && !value.includes("@")) newErrors.push("Email không hợp lệ");
    if (!selectValue) newSelectErrors.push("Vui lòng chọn option");
    if (!dateValue) newDateErrors.push("Vui lòng chọn ngày");
    setErrors(newErrors);
    setSelectErrors(newSelectErrors);
    setDateErrors(newDateErrors);
    return newErrors.length === 0 && newSelectErrors.length === 0 && newDateErrors.length === 0;
  };

  const send = () => {
    if (validate()) {
      setShowJson(true);
    } else {
      setShowJson(false);
    }
  };

  return (
    <Card
      title="Test AntdInput/Select/Date"
      style={{ marginBottom: 24 }}
    >
      <AntdInput
        value={value}
        onChange={setValue}
        placeholder="Nhập email..."
        errors={errors}
      />
      <div style={{ height: 16 }} />
      <AntdSelect
        value={selectValue}
        onChange={setSelectValue}
        options={selectOptions}
        placeholder="Chọn option..."
        errors={selectErrors}
        allowClear
      />
      <div style={{ height: 16 }} />
      <AntdDatePicker
        value={dateValue}
        onChange={setDateValue}
        placeholder="Chọn ngày..."
        format="DD/MM/YYYY"
        errors={dateErrors}
      />
      <div style={{ height: 16 }} />
      <AntdSwitch value={switchValue} onChange={setSwitchValue} onValue="active" offValue="inactive" />
      <div style={{ margin: "8px 0" }}>Switch value: {switchValue}</div>
      <Button
        type="primary"
        onClick={send}
        style={{ marginTop: 12 }}
      >
        send
      </Button>
      {showJson && (
        <pre style={{ background: "#f6f6f6", padding: 12, borderRadius: 6, marginTop: 16 }}>
          {JSON.stringify({ value, selectValue, dateValue, switchValue }, null, 2)}
        </pre>
      )}
    </Card>
  );
};
