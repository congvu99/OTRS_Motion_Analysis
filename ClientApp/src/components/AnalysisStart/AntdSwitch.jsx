import React from "react";
import { Switch } from "antd";

export const AntdSwitch = ({
  value,
  onChange,
  onValue = "on",
  offValue = "off",
  ...rest
}) => {
  const checked = value === onValue;
  const handleChange = (checked) => {
    onChange(checked ? onValue : offValue);
  };
  return <Switch checked={checked} onChange={handleChange} {...rest} />;
};
