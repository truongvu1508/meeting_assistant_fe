import { useRef } from 'react';
import {
  CloudUploadOutlined,
  ShopOutlined,
  LinkOutlined,
} from '@ant-design/icons';
import { INDUSTRIES } from '../constants';
import FieldLabel from './FieldLabel';
import FieldInput from './FieldInput';
import ErrorAlert from './ErrorAlert';

const toSlug = (name) =>
  name.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

const TEAM_SIZES = ['1–10', '11–50', '51–200', '200+'];

const Step1_CompanyProfile = ({ data, onChange, error }) => {
  const fileInputRef = useRef(null);

  const handleFile = (file) => {
    if (!file) return;
    onChange('logo', file);
    onChange('logoPreview', URL.createObjectURL(file));
  };

  const handleNameChange = (val) => {
    onChange('companyName', val);
    if (!data.slugManual) onChange('slug', toSlug(val));
  };

  return (
    <div className="flex flex-col gap-5">
      {error && <ErrorAlert message={error} />}

      {/* Logo upload */}
      <div>
        <FieldLabel optional>Company Logo</FieldLabel>
        <div
          onClick={() => fileInputRef.current?.click()}
          onDrop={(e) => { e.preventDefault(); handleFile(e.dataTransfer.files?.[0]); }}
          onDragOver={(e) => e.preventDefault()}
          className="border-2 border-dashed border-[#c8c4d5] rounded-xl flex flex-col items-center justify-center py-7 cursor-pointer transition-all hover:border-[#1f108e] hover:bg-[#eff4ff] group"
        >
          {data.logoPreview ? (
            <>
              <img src={data.logoPreview} alt="Logo" className="h-14 object-contain" />
              <p className="text-xs text-[#777584] mt-2">Click to replace</p>
            </>
          ) : (
            <>
              <div className="w-11 h-11 rounded-xl bg-[#eff4ff] flex items-center justify-center mb-2.5 group-hover:bg-[#dde6ff] transition-colors">
                <CloudUploadOutlined style={{ fontSize: 22, color: '#1f108e' }} />
              </div>
              <p className="text-[14px] font-medium text-[#0b1c30]">Click to upload or drag and drop</p>
              <p className="text-[12px] text-[#777584] mt-1">SVG, PNG, JPG (max. 800×800px)</p>
            </>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
        </div>
      </div>

      {/* Company name + Slug */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <FieldLabel required>Company Name</FieldLabel>
          <FieldInput
            type="text"
            placeholder="Acme Corp"
            value={data.companyName}
            prefix={<ShopOutlined />}
            onChange={(e) => handleNameChange(e.target.value)}
          />
        </div>
        <div>
          <FieldLabel required>Workspace Slug</FieldLabel>
          <FieldInput
            type="text"
            placeholder="acme-corp"
            value={data.slug}
            mono
            prefix={<LinkOutlined />}
            onChange={(e) => { onChange('slug', e.target.value); onChange('slugManual', true); }}
            hint={data.slug ? `meetingai.app/${data.slug}` : undefined}
          />
        </div>
      </div>


      {/* Industry */}
      <div>
        <FieldLabel optional>Industry</FieldLabel>
        <div className="flex flex-wrap gap-2">
          {INDUSTRIES.map((ind) => (
            <button
              key={ind}
              type="button"
              onClick={() => onChange('industry', data.industry === ind ? '' : ind)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-all ${
                data.industry === ind
                  ? 'bg-[#1f108e] text-white border-[#1f108e]'
                  : 'bg-white text-[#464553] border-[#c8c4d5] hover:border-[#1f108e] hover:text-[#1f108e]'
              }`}
            >
              {ind}
            </button>
          ))}
        </div>
      </div>

      {/* Team size */}
      <div>
        <FieldLabel optional>Team Size</FieldLabel>
        <div className="grid grid-cols-4 gap-2">
          {TEAM_SIZES.map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => onChange('teamSize', data.teamSize === size ? '' : size)}
              className={`py-2 rounded-lg text-sm font-medium border transition-all ${
                data.teamSize === size
                  ? 'bg-[#1f108e] text-white border-[#1f108e]'
                  : 'bg-white text-[#464553] border-[#c8c4d5] hover:border-[#1f108e] hover:text-[#1f108e]'
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Step1_CompanyProfile;