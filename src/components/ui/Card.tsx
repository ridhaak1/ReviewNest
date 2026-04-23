interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  padding?: "sm" | "md" | "lg";
}

const paddings = { sm: "p-4", md: "p-6", lg: "p-8" };

export const Card = ({
  children,
  className = "",
  hover = false,
  padding = "md",
}: CardProps) => (
  <div
    className={`bg-white border border-[#E2E8F2] rounded-2xl shadow-[0_4px_16px_rgba(15,31,61,0.10)] ${paddings[padding]} ${hover ? "hover:shadow-[0_8px_32px_rgba(15,31,61,0.14)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer" : ""} ${className}`}
  >
    {children}
  </div>
);
