import React from "react";
import { Input } from "antd";

export const AntdInput = ({
  value,
  onChange,
  placeholder = "",
  min,
  max,
  style,
  errors = [],
  ...rest
}) => (
  <div>
    <Input
      value={value}
      onChange={e => onChange && onChange(e.target.value)}
      placeholder={placeholder}
      min={min}
      max={max}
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
