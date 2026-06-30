import { Form, Modal } from "antd";
import { useEffect } from "react";

export default function EditModal({
  open,
  title,
  form,
  initialValues,
  onCancel,
  onSubmit,
  confirmLoading = false,
  width = 640,
  children,
}) {
  useEffect(() => {
    if (open) {
      form.setFieldsValue(initialValues || {});
    } else {
      form.resetFields();
    }
  }, [form, initialValues, open]);

  return (
    <Modal
      open={open}
      title={title}
      onCancel={onCancel}
      onOk={() => form.submit()}
      okText="Lưu thay đổi"
      cancelText="Hủy"
      confirmLoading={confirmLoading}
      destroyOnHidden
      width={width}
    >
      <Form form={form} layout="vertical" onFinish={onSubmit}>
        {children}
      </Form>
    </Modal>
  );
}
