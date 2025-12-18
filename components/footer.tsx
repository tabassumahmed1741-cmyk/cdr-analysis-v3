export default function Footer() {
  return (
    <footer className="bg-card border-t border-border mt-12">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="flex items-center justify-center w-8 h-8 bg-primary rounded">
                <span className="text-lg font-bold text-primary-foreground">RTF</span>
              </div>
              <span className="text-foreground font-semibold">CDR Analyzer</span>
            </div>
            <p className="text-muted-foreground text-sm">Advanced Call Detail Record Analysis</p>
          </div>

          <div>
            <h4 className="text-foreground font-semibold mb-3">Quick Links</h4>
            <ul className="space-y-2 text-muted-foreground text-sm">
              <li>
                <a href="#" className="hover:text-foreground transition">
                  Documentation
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-foreground transition">
                  API Reference
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-foreground transition">
                  Support
                </a>
              </li>
            </ul>
          </div>

          <div className="text-right">
            <p className="text-foreground font-semibold mb-2">Powered by</p>
            <p className="text-muted-foreground text-sm">RTF Digital Forensic Lab</p>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-8 text-center text-muted-foreground text-sm">
          <p>&copy; 2025 RTF CDR Analyzer. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
