import { LoadingOutlined } from '@ant-design/icons';
 
const Spinner = ({ label }) => (
  <span className="flex items-center gap-2">
    <LoadingOutlined style={{ fontSize: 16, color: 'white' }} spin />
    {label}
  </span>
);

export default Spinner;