export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center relative overflow-hidden">
      {/* Background Ambient Effects */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-[20%] left-[10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[150px]" />
        <div className="absolute bottom-[20%] right-[10%] w-[50%] h-[50%] bg-accent-saffron/5 rounded-full blur-[150px]" />
      </div>
      
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4">
        {children}
      </div>
    </div>
  );
}
