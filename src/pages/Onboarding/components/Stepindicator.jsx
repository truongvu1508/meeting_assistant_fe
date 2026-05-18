import { CheckOutlined } from '@ant-design/icons';
import { STEPS } from '../constants';

const StepIndicator = ({ current }) => (
  <div className="flex flex-col">
    {STEPS.map((step, idx) => {
      const isDone   = step.id < current;
      const isActive = step.id === current;
      return (
        <div key={step.id} className="flex items-start gap-3">
          <div className="flex flex-col items-center">
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-all duration-300 ${
                isDone    ? 'bg-[#1f108e] text-white'
                : isActive ? 'bg-[#1f108e] text-white ring-4 ring-[#1f108e]/20'
                : 'bg-white border-2 border-[#c8c4d5] text-[#777584]'
              }`}
            >
              {isDone ? <CheckOutlined style={{ fontSize: 11 }} /> : step.id}
            </div>
            {idx < STEPS.length - 1 && (
              <div className={`w-px h-7 mt-0.5 ${isDone ? 'bg-[#1f108e]/40' : 'bg-[#ddd9f0]'}`} />
            )}
          </div>
          <div className="pt-0.5 pb-5">
            <p className={`text-[13px] font-semibold leading-none ${isActive ? 'text-[#0b1c30]' : isDone ? 'text-[#1f108e]' : 'text-[#777584]'}`}>
              {step.label}
            </p>
            <p className="text-[11px] text-[#aaa7b8] mt-1">
              {isDone ? 'Completed' : step.sub}
            </p>
          </div>
        </div>
      );
    })}
  </div>
);

export default StepIndicator;