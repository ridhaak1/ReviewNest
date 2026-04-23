type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: React.ReactNode;
}

const styles: Record<Variant, string> = {
  primary:
    "bg-[#F5A623] text-[#0F1F3D] hover:bg-[#FFC94D] shadow-[0_4px_20px_rgba(245,166,35,0.30)]",
  secondary: "bg-[#0F1F3D] text-white hover:bg-[#1B3060]",
  ghost:
    "bg-transparent text-[#0F1F3D] hover:bg-[#E2E8F2] border border-[#E2E8F2]",
  danger: "bg-[#EF4444] text-white hover:bg-red-600",
};

const sizes: Record<Size, string> = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-5 py-2.5 text-base",
  lg: "px-7 py-3.5 text-lg",
};

export const Button = ({
  variant = "primary",
  size = "md",
  loading,
  icon,
  children,
  className = "",
  ...props
}: ButtonProps) => (
  <button
    className={`inline-flex items-center gap-2 font-medium rounded-full transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-[DM_Sans] ${styles[variant]} ${sizes[size]} ${className}`}
    disabled={loading || props.disabled}
    {...props}
  >
    {loading ? (
      <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
    ) : (
      icon
    )}
    {children}
  </button>
);
