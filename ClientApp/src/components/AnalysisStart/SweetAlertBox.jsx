import React from "react";
import Swal from "sweetalert2";

export const SweetAlertBox = ({
  type = "alert",
  title = "",
  text = "",
  icon = "info",
  confirmText = "OK",
  cancelText = "Cancel",
  onConfirm,
  onCancel,
  show = false,
}) => {
  React.useEffect(() => {
    if (!show) return;
    if (type === "alert") {
      Swal.fire({
        title,
        text,
        icon,
        confirmButtonText: confirmText,
      }).then(result => {
        if (result.isConfirmed && onConfirm) onConfirm();
      });
    } else if (type === "confirm") {
      Swal.fire({
        title,
        text,
        icon: icon || "question",
        showCancelButton: true,
        confirmButtonText: confirmText,
        cancelButtonText: cancelText,
      }).then(result => {
        if (result.isConfirmed && onConfirm) onConfirm();
        if (result.isDismissed && onCancel) onCancel();
      });
    }
  }, [show, type, title, text, icon, confirmText, cancelText, onConfirm, onCancel]);

  return null;
};
