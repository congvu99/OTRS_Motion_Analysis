import React from "react";
import { Select } from "antd";

export const AntdSelect = ({
  value,
  onChange,
  options = [],
  placeholder = "",
  style,
  errors = [],
  ...rest
}) => (
  <div>
    <Select
      value={value}
      onChange={onChange}
      options={options}
      placeholder={placeholder}
      style={{ width: "100%", ...style }}
      {...rest}
    />
    {errors && errors.length > 0 && (
      <ul style={{ color: "red", margin: "4px 0 0 0", padding: 0, fontSize: 13 }}>
        {errors.map((err, idx) => (
          <li key={idx} style={{ listStyle: "none" }}>{err}</li>
        ))}
      </ul>
    )}
  </div>
);
