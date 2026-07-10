export default function Footer() {
  return (
    <footer className="bg-orange mt-auto border-t-2 border-orange-dark">
      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-body">
          <div>
            <h3 className="font-bold text-lg text-black mb-2 font-title">Indian Note Detector</h3>
            <p className="text-black text-sm">
              Advanced currency note detection and validation system for Indian Rupees.
            </p>
          </div>
          <div>
            <h3 className="font-bold text-lg text-black mb-2 font-header">Quick Links</h3>
            <ul className="space-y-1 text-sm">
              <li>
                <a href="/" className="text-black hover:underline font-special">Home</a>
              </li>
              <li>
                <a href="/detection" className="text-black hover:underline font-special">Detection</a>
              </li>
              <li>
                <a href="/history" className="text-black hover:underline font-special">History</a>
              </li>
              <li>
                <a href="/statistics" className="text-black hover:underline font-special">Statistics</a>
              </li>
              <li>
                <a href="/about" className="text-black hover:underline font-special">About</a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold text-lg text-black mb-2 font-header">Contact</h3>
            <p className="text-black text-sm">
              For support and inquiries, please contact us.
            </p>
          </div>
        </div>
        <div className="border-t border-orange-dark mt-6 pt-4 text-center">
          <p className="text-black text-sm font-body">
            © 2024 Indian Note Detector. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}

