export function OnboardingIllustration({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <svg width="260" height="220" viewBox="0 0 260 220" fill="none" xmlns="http://www.w3.org/2000/svg" className="mx-auto mb-6">
        <defs>
          <linearGradient id="carGrad" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#F5A623" />
            <stop offset="100%" stopColor="#E59412" />
          </linearGradient>
        </defs>
        <path d="M40 110 C40 90 80 80 110 80 C140 80 180 90 180 110 L200 110 L205 130 L195 135 C190 150 160 150 145 145 C130 140 100 140 70 145 C55 150 50 135 45 130 L40 110 Z" fill="url(#carGrad)" />
        <circle cx="75" cy="132" r="9" fill="#111315" />
        <circle cx="175" cy="132" r="9" fill="#111315" />
        <path d="M90 110 L100 95 L130 95 L140 110 Z" fill="#DC2626" />
        <circle cx="200" cy="95" r="20" fill="#F7F8FA" stroke="#D9DCE3" strokeWidth="2" />
        <circle cx="200" cy="95" r="8" fill="#F5A623" />
        <circle cx="200" cy="95" r="3" fill="#111315" />
        <circle cx="140" cy="132" r="3" fill="#111315" />
      </svg>
      <svg width="200" height="140" viewBox="0 0 200 140" fill="none" xmlns="http://www.w3.org/2000/svg" className="mx-auto">
        <path d="M30 60 Q30 40 50 40 L120 40 Q140 40 140 60 L140 90 Q140 110 120 110 L50 110 Q30 110 30 90 Z" stroke="#F5A623" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cx="30" cy="90" r="8" fill="#111315" />
        <circle cx="120" cy="110" r="8" fill="#111315" />
        <circle cx="60" cy="75" r="6" fill="#F5A623" opacity="0.9" />
        <path d="M70 75 L90 60 L100 70 L80 85 Z" stroke="#E59412" strokeWidth="3" strokeLinecap="round" fill="none" />
      </svg>
    </div>
  );
}
