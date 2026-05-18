import { ExclamationCircleOutlined } from '@ant-design/icons';
 
const ErrorAlert = ({ message }) => (
  <div className="mb-5 px-4 py-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2.5">
    <ExclamationCircleOutlined style={{ color: '#ef4444', marginTop: 2, flexShrink: 0 }} />
    <p className="text-sm text-red-700">{message}</p>
  </div>
);

export default ErrorAlert;