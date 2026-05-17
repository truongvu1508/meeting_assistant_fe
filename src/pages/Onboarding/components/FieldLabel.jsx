const FieldLabel = ({ children, required, optional }) => (
  <label className="block text-[13px] font-semibold text-[#0b1c30] mb-1.5">
    {children}
    {required && <span className="text-red-400 ml-0.5">*</span>}
    {optional && <span className="text-[#aaa7b8] font-normal ml-1 text-[12px]">(optional)</span>}
  </label>
);

export default FieldLabel;