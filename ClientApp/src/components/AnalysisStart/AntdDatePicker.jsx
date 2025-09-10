import React from "react";
import { DatePicker } from "antd";
import moment from "moment";

export const AntdDatePicker = ({
  value,
  onChange,
  placeholder = "",
  format = "DD/MM/YYYY",
  min,
  max,
  style,
  errors = [],
  ...rest
}) => (
  <div>
    <DatePicker
      value={value ? moment(value, format) : null}
      onChange={date => onChange && onChange(date ? date.format(format) : null)}
      placeholder={placeholder}
      format={format}
      style={{ width: "100%", ...style }}
      {...(min ? { disabledDate: current => current && current < moment(min, format) } : {})}
      {...(max ? { disabledDate: current => current && current > moment(max, format) } : {})}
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
