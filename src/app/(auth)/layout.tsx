export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background">
      {/* Background decorative elements */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-accent/5 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/3 blur-3xl" />
        {/* Grid pattern overlay */}
        <svg className="absolute inset-0 h-full w-full opacity-[0.03]">
          <defs>
            <pattern
              id="grid"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* Industrial equipment silhouette */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 flex justify-center opacity-[0.04]">
        <svg
          viewBox="0 0 800 200"
          className="h-48 w-full max-w-4xl"
          fill="currentColor"
        >
          <rect x="50" y="80" width="60" height="120" rx="4" />
          <rect x="130" y="60" width="80" height="140" rx="4" />
          <rect x="230" y="100" width="40" height="100" rx="2" />
          <rect x="290" y="50" width="100" height="150" rx="6" />
          <rect x="410" y="70" width="50" height="130" rx="4" />
          <rect x="480" y="40" width="120" height="160" rx="8" />
          <rect x="620" y="90" width="70" height="110" rx="4" />
          <rect x="710" y="60" width="40" height="140" rx="3" />
          <line x1="50" y1="200" x2="750" y2="200" strokeWidth="4" />
        </svg>
      </div>

      <div className="relative z-10">{children}</div>
    </div>
  )
}
