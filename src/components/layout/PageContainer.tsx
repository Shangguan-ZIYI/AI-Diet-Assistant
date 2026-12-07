import { cn } from "@/lib/utils";

interface PageContainerProps extends React.HTMLAttributes<HTMLElement> {
  /** Leave room for the fixed bottom navigation */
  withBottomNav?: boolean;
  noPadding?: boolean;
}

export function PageContainer({
  children,
  className,
  withBottomNav = true,
  noPadding = false,
  ...props
}: PageContainerProps) {
  return (
    <main
      className={cn(
        "flex-1",
        !noPadding && "px-4 pt-4",
        withBottomNav ? "pb-[calc(96px+env(safe-area-inset-bottom))]" : "pb-8",
        className
      )}
      {...props}
    >
      {children}
    </main>
  );
}
