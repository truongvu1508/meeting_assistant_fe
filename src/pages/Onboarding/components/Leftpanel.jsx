import {
  SafetyCertificateOutlined,
  AuditOutlined,
  GlobalOutlined,
  AppstoreOutlined,
} from '@ant-design/icons';
import { LEFT_CONTENT } from '../constants';
import StepIndicator from './StepIndicator';

const TRUST_BADGES = [
  { icon: <SafetyCertificateOutlined style={{ fontSize: 13 }} />, label: 'GDPR Compliant'   },
  { icon: <AuditOutlined             style={{ fontSize: 13 }} />, label: 'SOC2 Certified'   },
  { icon: <GlobalOutlined            style={{ fontSize: 13 }} />, label: 'Enterprise Ready' },
];

const LeftPanel = ({ currentStep }) => {
  const { heading, sub, features } = LEFT_CONTENT[currentStep - 1];

  return (
    <div className="flex flex-col p-9 bg-[#f5f4fb] h-full">
      {/* Brand */}
      <div className="flex items-center gap-2.5 mb-9">
        <div className="w-9 h-9 rounded-[10px] flex items-center justify-center bg-[#1f108e] text-white">
          <AppstoreOutlined style={{ fontSize: 18 }} />
        </div>
        <span className="text-[#0b1c30] text-lg font-bold tracking-tight">MeetingAI</span>
      </div>

      {/* Heading */}
      <div className="mb-6">
        <h1 className="text-[22px] font-bold text-[#0b1c30] leading-tight tracking-tight mb-2 whitespace-pre-line">
          {heading}
        </h1>
        <p className="text-[#464553] text-[13px] leading-relaxed">{sub}</p>
      </div>

      {/* Feature cards */}
      <div className="flex flex-col gap-2 mb-8">
        {features.map(({ icon, text }) => (
          <div key={text} className="flex items-center gap-3 bg-white rounded-xl px-3.5 py-2.5 border border-[#ebe9f4]">
            <span className="flex-shrink-0 flex items-center justify-center w-7 h-7 rounded-lg bg-[#eff4ff]">
              {icon}
            </span>
            <p className="text-[12px] text-[#464553] font-medium">{text}</p>
          </div>
        ))}
      </div>

      <StepIndicator current={currentStep} />

      {/* Trust badges */}
      <div className="mt-auto pt-4 flex flex-col gap-2">
        {TRUST_BADGES.map(({ icon, label }) => (
          <div key={label} className="flex items-center gap-2 text-[#777584] text-xs">
            <span className="text-[#1f108e] flex items-center">{icon}</span>
            {label}
          </div>
        ))}
      </div>
    </div>
  );
};

export default LeftPanel;