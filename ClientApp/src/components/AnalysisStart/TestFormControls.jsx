import React from "react";
import { Card, Button } from "antd";
import { AntdInput } from "./AntdInput";
import { AntdSelect } from "./AntdSelect";
import { AntdDatePicker } from "./AntdDatePicker";
import styled from "styled-components";
import { SweetAlertBox } from "./SweetAlertBox";

const FormRow = styled.div`
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  align-items: flex-end;
  margin-bottom: 16px;
  overflow-x: auto;
`;
const FormField = styled.div`
  flex: 1;
  min-width: 200px;
  max-width: 500px;
`;
const FormLabel = styled.label`
  display: block;
  margin-bottom: 4px;
  font-weight: 500;
`;

export const TestFormControls = ({
    initialTitle = "",
    initialItemCode = "",
    initialProcessName = "",
    initialStatus,
    initialRegisterDate
}) => {
    const [title, setTitle] = React.useState(initialTitle);
    const [itemCode, setItemCode] = React.useState(initialItemCode);
    const [processName, setProcessName] = React.useState(initialProcessName);
    const [status, setStatus] = React.useState(initialStatus);
    const [fromDate, setFromDate] = React.useState(initialRegisterDate);
    const [toDate, setToDate] = React.useState(initialRegisterDate);
    const [jsonData, setJsonData] = React.useState(null);
    const [showAlert, setShowAlert] = React.useState(false);
    const [showConfirm, setShowConfirm] = React.useState(false);
    const [confirmResult, setConfirmResult] = React.useState("");

    const statusOptions = [
        { label: "Active", value: "active" },
        { label: "Inactive", value: "inactive" },
        { label: "Pending", value: "pending" },
    ];

    const handleSend = () => {
        setJsonData({
            title,
            itemCode,
            processName,
            status,
            fromDate,
            toDate,
        });
    };

    return (
        <Card title="Test Form Controls" style={{ marginBottom: 24 }}>
            <FormRow>
                <FormField>
                    <FormLabel htmlFor="title">Title</FormLabel>
                    <AntdInput
                        value={title}
                        onChange={setTitle}
                        placeholder="Title"
                        name="title"
                        id="title"
                    />
                </FormField>
                <FormField>
                    <FormLabel htmlFor="itemCode">Item code</FormLabel>
                    <AntdInput
                        value={itemCode}
                        onChange={setItemCode}
                        placeholder="Item code"
                        name="itemCode"

                    />
                </FormField>
                <FormField>
                    <FormLabel htmlFor="processName">Process name</FormLabel>
                    <AntdInput
                        value={processName}
                        onChange={setProcessName}
                        placeholder="Process name"
                        name="processName"
                    />
                </FormField>
                <FormField>
                    <FormLabel htmlFor="status">Status</FormLabel>
                    <AntdSelect
                        value={status}
                        onChange={setStatus}
                        options={statusOptions}
                        placeholder="Status"
                        allowClear
                        name="status"
                    />
                </FormField>
                <FormField>
                    <FormLabel htmlFor="fromDate">From Date</FormLabel>
                    <AntdDatePicker
                        value={fromDate}
                        onChange={setFromDate}
                        placeholder="From Date"
                        format="DD/MM/YYYY"
                        name="fromDate"
                        max={toDate}
                    />
                </FormField>
                <FormField>
                    <FormLabel htmlFor="toDate">To Date</FormLabel>
                    <AntdDatePicker
                        value={toDate}
                        onChange={setToDate}
                        placeholder="To Date"
                        format="DD/MM/YYYY"
                        name="toDate"
                        id="toDate"
                        min={fromDate}
                    />
                </FormField>
                <Button type="primary" onClick={handleSend} style={{ flex: "none", marginTop: 22 }}>Search</Button>
            </FormRow>
            <FormRow>
                {jsonData && (
                    <pre style={{ background: "#f6f6f6", padding: 12, borderRadius: 6 }}>
                        {JSON.stringify(jsonData, null, 2)}
                    </pre>
                )}
            </FormRow>

        </Card>
    );
};
