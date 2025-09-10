import React from "react";
import { Select, Input, DatePicker } from "antd";
import moment from "moment";

export const CustomFormControls = ({
  selectOptions = [],
  selectValue,
  onSelectChange,
  inputValue,
  onInputChange,
  dateValue,
  onDateChange,
  dateFormat = "DD/MM/YYYY"
}) => {
  return (
    <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
      <Select
        style={{ minWidth: 120 }}
        value={selectValue}
        onChange={onSelectChange}
        options={selectOptions}
        placeholder="Select option"
      />
      <Input
        style={{ minWidth: 180 }}
        value={inputValue}
        onChange={e => onInputChange(e.target.value)}
        placeholder="Enter text"
      />
      <DatePicker
        style={{ minWidth: 150 }}
        value={dateValue ? moment(dateValue, dateFormat) : null}
        onChange={date => onDateChange(date ? date.format(dateFormat) : null)}
        format={dateFormat}
        placeholder="Select date"
      />
    </div>
  );
};
