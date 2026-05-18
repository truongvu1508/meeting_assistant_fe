const FieldInput = ({ prefix, suffix, mono, hint, error: fieldError, className = '', ...props }) => (
  <div>
    <div className={`flex items-center gap-2.5 h-11 px-3.5 border rounded-lg bg-white transition-colors focus-within:border-[#1f108e] ${fieldError ? 'border-red-400' : 'border-[#c8c4d5]'} ${className}`}>
      {prefix && <span className="text-[#777584] flex-shrink-0 flex items-center">{prefix}</span>}
      <input
        {...props}
        className={`flex-1 border-none outline-none bg-transparent text-[15px] text-[#0b1c30] placeholder-[#aaa7b8] ${mono ? 'font-mono text-sm' : ''}`}
      />
      {suffix && <span className="text-[#777584] flex-shrink-0 flex items-center">{suffix}</span>}
    </div>
    {hint && !fieldError && <p className="text-[11px] text-[#777584] mt-1">{hint}</p>}
    {fieldError && <p className="text-[11px] text-red-500 mt-1">{fieldError}</p>}
  </div>
);

export default FieldInput;