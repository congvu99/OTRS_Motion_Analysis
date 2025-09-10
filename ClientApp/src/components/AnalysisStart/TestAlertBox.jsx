import React from "react";
import { Button } from "antd";
import { SweetAlertBox } from "./SweetAlertBox";

export const TestAlertBox = () => {
  const [showAlert, setShowAlert] = React.useState(false);
  const [showConfirm, setShowConfirm] = React.useState(false);
  const [confirmResult, setConfirmResult] = React.useState("");
  const [alertType, setAlertType] = React.useState("success");

  return (
    <div style={{ display: "flex", gap: 16, marginBottom: 24 }}>
      <Button onClick={() => { setAlertType("success"); setShowAlert(true); }}>Thông báo thành công</Button>
      <Button onClick={() => { setAlertType("error"); setShowAlert(true); }}>Thông báo lỗi</Button>
      <Button onClick={() => setShowConfirm(true)}>Test Confirm</Button>
      <SweetAlertBox
        show={showAlert}
        type="alert"
        title={alertType === "success" ? "Thành công" : "Lỗi"}
        text={alertType === "success" ? "Đây là thông báo thành công!" : "Đã xảy ra lỗi!"}
        icon={alertType}
        confirmText="Close"
        onConfirm={() => setShowAlert(false)}
      />
      <SweetAlertBox
        show={showConfirm}
        type="confirm"
        title="Xác nhận"
        text="Bạn có chắc muốn thực hiện?"
        onConfirm={() => { setShowConfirm(false); setConfirmResult("Đã xác nhận!"); }}
        onCancel={() => { setShowConfirm(false); setConfirmResult("Đã hủy!"); }}
      />
      {confirmResult && (
        <div style={{ marginLeft: 16, color: "#1890ff" }}>{confirmResult}</div>
      )}
    </div>
  );
}
