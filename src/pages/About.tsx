export default function About() {
  return (
    <div className="flex-1 bg-cream min-h-screen py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          {/* Page Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-black mb-4 font-title">About Indian Note Detector</h1>
            <p className="text-xl text-black font-body">Advanced currency note detection and validation system</p>
          </div>

          {/* Main Content */}
          <div className="space-y-6">
            {/* Overview */}
            <div className="bg-orange rounded-2xl shadow-xl p-8 border-2 border-black font-body">
              <h2 className="text-2xl font-bold text-black mb-4 font-header">Overview</h2>
              <p className="text-black leading-relaxed">
                Indian Note Detector is a comprehensive system designed to detect, validate, and analyze 
                Indian currency notes. Our advanced detection algorithms can identify the denomination, 
                verify authenticity, and analyze security features of Indian Rupee notes.
              </p>
            </div>

            {/* Features */}
            <div className="bg-orange rounded-2xl shadow-xl p-8 border-2 border-black font-body">
              <h2 className="text-2xl font-bold text-black mb-4 font-header">Key Features</h2>
              <ul className="space-y-3 text-black">
                <li className="flex items-start">
                  <span className="text-orange-dark mr-3 font-bold">✓</span>
                  <span><strong>Advanced Detection:</strong> Sophisticated algorithms to detect note denominations (₹10, ₹20, ₹50, ₹100, ₹200, ₹500, ₹2000)</span>
                </li>
                <li className="flex items-start">
                  <span className="text-orange-dark mr-3 font-bold">✓</span>
                  <span><strong>Authenticity Verification:</strong> Multi-factor validation including security features, dimensions, and image quality</span>
                </li>
                <li className="flex items-start">
                  <span className="text-orange-dark mr-3 font-bold">✓</span>
                  <span><strong>Security Feature Detection:</strong> Identifies watermarks, security threads, holograms, and microprinting</span>
                </li>
                <li className="flex items-start">
                  <span className="text-orange-dark mr-3 font-bold">✓</span>
                  <span><strong>Confidence Scoring:</strong> Provides confidence scores for detection accuracy</span>
                </li>
                <li className="flex items-start">
                  <span className="text-orange-dark mr-3 font-bold">✓</span>
                  <span><strong>History Tracking:</strong> Complete history of all detections with filtering and search capabilities</span>
                </li>
                <li className="flex items-start">
                  <span className="text-orange-dark mr-3 font-bold">✓</span>
                  <span><strong>Statistics & Analytics:</strong> Comprehensive statistics and visualizations of detection patterns</span>
                </li>
              </ul>
            </div>

            {/* Supported Denominations */}
            <div className="bg-orange rounded-2xl shadow-xl p-8 border-2 border-black font-body">
              <h2 className="text-2xl font-bold text-black mb-4 font-header">Supported Denominations</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[10, 20, 50, 100, 200, 500, 2000].map((amount) => (
                  <div key={amount} className="bg-cream rounded-lg p-4 text-center border-2 border-black">
                    <span className="text-3xl font-bold text-black">₹{amount}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Technology */}
            <div className="bg-orange rounded-2xl shadow-xl p-8 border-2 border-black font-body">
              <h2 className="text-2xl font-bold text-black mb-4 font-header">Technology Stack</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-bold text-black mb-2 font-special">Frontend</h3>
                  <ul className="space-y-1 text-black">
                    <li>• React 19 with TypeScript</li>
                    <li>• React Router for navigation</li>
                    <li>• Tailwind CSS for styling</li>
                    <li>• Modern responsive design</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-black mb-2 font-special">Backend</h3>
                  <ul className="space-y-1 text-black">
                    <li>• FastAPI (Python)</li>
                    <li>• SQLite database</li>
                    <li>• Pillow for image processing</li>
                    <li>• Advanced detection algorithms</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Security Features */}
            <div className="bg-orange rounded-2xl shadow-xl p-8 border-2 border-black font-body">
              <h2 className="text-2xl font-bold text-black mb-4 font-header">Security Features Detected</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {[
                  'Watermark',
                  'Security Thread',
                  'Hologram',
                  'Microprinting',
                  'See-through Register',
                  'Color-shifting Ink',
                  'Latent Image',
                  'Intaglio Printing'
                ].map((feature) => (
                  <div key={feature} className="bg-cream rounded-lg p-3 border-2 border-black">
                    <span className="text-black font-semibold">🔒 {feature}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Note */}
            <div className="bg-orange rounded-2xl shadow-xl p-8 border-2 border-black border-yellow-500 font-body">
              <h2 className="text-2xl font-bold text-black mb-4 font-header">⚠️ Important Note</h2>
              <p className="text-black leading-relaxed">
                This system is designed for demonstration and educational purposes. For production use, 
                it is recommended to integrate advanced OCR (Optical Character Recognition) systems and 
                machine learning models trained specifically on Indian currency notes. Always verify 
                currency notes through official channels for critical transactions.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

