interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export const Input = ({
  label,
  error,
  icon,
  className = "",
  ...props
}: InputProps) => (
  <div className="flex flex-col gap-1.5">
    {label && (
      <label className="text-sm font-medium text-[#0F1F3D] font-[DM_Sans]">
        {label}
      </label>
    )}
    <div className="relative">
      {icon && (
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8A97B0]">
          {icon}
        </span>
      )}
      <input
        className={`w-full border border-[#E2E8F2] rounded-xl px-4 py-2.5 text-[#0F1F3D] placeholder:text-[#8A97B0] bg-white focus:outline-none focus:border-[#F5A623] focus:ring-2 focus:ring-[#FFF3D4] transition-all duration-150 font-[DM_Sans] ${icon ? "pl-10" : ""} ${error ? "border-red-400 focus:border-red-400 focus:ring-red-50" : ""} ${className}`}
        {...props}
      />
    </div>
    {error && (
      <span className="text-xs text-red-500 font-[DM_Sans]">{error}</span>
    )}
  </div>
);
