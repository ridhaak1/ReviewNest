type BadgeVariant =
  | "positive"
  | "negative"
  | "neutral"
  | "warning"
  | "platform";

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
}

const variants: Record<BadgeVariant, string> = {
  positive: "bg-teal-50 text-teal-700 border-teal-200",
  negative: "bg-[#FEE2E2] text-red-700 border-red-200",
  neutral: "bg-[#F8F9FC] text-[#4A5978] border-[#E2E8F2]",
  warning: "bg-[#FFF3D4] text-amber-700 border-amber-200",
  platform: "bg-[#0F1F3D] text-white border-transparent",
};

export const Badge = ({ variant = "neutral", children }: BadgeProps) => (
  <span
    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border font-[DM_Sans] ${variants[variant]}`}
  >
    {children}
  </span>
);
