"use client"

interface HeaderProps {
  username: string
  onLogout: () => void
}

export default function Header({ username, onLogout }: HeaderProps) {
  return (
    <header className="bg-card border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 bg-primary rounded-lg">
            <span className="text-xl font-bold text-primary-foreground">RTF</span>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">CDR Analyzer</h1>
            <p className="text-xs text-muted-foreground">Digital Forensic Lab</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className="text-sm font-medium text-foreground">Logged in as</p>
            <p className="text-sm text-primary font-semibold">{username}</p>
          </div>
          <button
            onClick={onLogout}
            className="px-4 py-2 bg-destructive text-destructive-foreground rounded-lg hover:bg-destructive/90 transition text-sm font-medium"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  )
}
