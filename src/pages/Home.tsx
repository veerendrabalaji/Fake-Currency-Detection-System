import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <div className="flex-1 bg-cream min-h-screen">
      {/* Hero Section */}
      <div className="bg-orange border-b-4 border-black">
        <div className="container mx-auto px-4 py-16 md:py-24">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl md:text-7xl font-bold text-black mb-6 font-title">
              🇮🇳 Indian Note Detector
            </h1>
            <p className="text-xl md:text-2xl text-black mb-8 font-body">
              Advanced AI-powered currency note detection and validation system
            </p>
            <p className="text-lg text-black mb-12 font-body max-w-2xl mx-auto">
              Instantly verify the authenticity of Indian currency notes and detect their denomination with cutting-edge technology
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/detection"
                className="bg-orange-dark text-white font-bold py-4 px-8 rounded-lg hover:bg-orange-light transition-all transform hover:scale-105 shadow-lg text-lg font-button touch-manipulation min-h-[44px]"
              >
                Start Detecting →
              </Link>
              <Link
                to="/about"
                className="bg-cream text-black border-2 border-black font-bold py-4 px-8 rounded-lg hover:bg-orange-light transition-all transform hover:scale-105 shadow-lg text-lg font-button touch-manipulation min-h-[44px]"
              >
                Learn More
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-black text-center mb-12 font-title">
            Powerful Features
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            <div className="bg-orange rounded-2xl shadow-xl p-8 border-2 border-black">
              <div className="text-5xl mb-4">🔍</div>
              <h3 className="text-2xl font-bold text-black mb-4 font-header">Smart Detection</h3>
              <p className="text-black font-body">
                Advanced algorithms automatically identify note denominations (₹10, ₹20, ₹50, ₹100, ₹200, ₹500, ₹2000) with high accuracy
              </p>
            </div>

            <div className="bg-orange rounded-2xl shadow-xl p-8 border-2 border-black">
              <div className="text-5xl mb-4">✅</div>
              <h3 className="text-2xl font-bold text-black mb-4 font-header">Authenticity Verification</h3>
              <p className="text-black font-body">
                Multi-factor validation checks security features including watermarks, security threads, holograms, and microprinting
              </p>
            </div>

            <div className="bg-orange rounded-2xl shadow-xl p-8 border-2 border-black">
              <div className="text-5xl mb-4">📊</div>
              <h3 className="text-2xl font-bold text-black mb-4 font-header">Analytics & History</h3>
              <p className="text-black font-body">
                Track all your detections with comprehensive statistics, filtering options, and detailed history
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-16">
            <div className="bg-orange rounded-2xl shadow-xl p-8 border-2 border-black">
              <div className="text-5xl mb-4">📷</div>
              <h3 className="text-2xl font-bold text-black mb-4 font-header">Multiple Input Methods</h3>
              <p className="text-black font-body mb-4">
                Choose your preferred method:
              </p>
              <ul className="text-black font-body space-y-2">
                <li>• Upload images from your device</li>
                <li>• Live camera capture on mobile and desktop</li>
                <li>• Support for all common image formats</li>
              </ul>
            </div>

            <div className="bg-orange rounded-2xl shadow-xl p-8 border-2 border-black">
              <div className="text-5xl mb-4">🔒</div>
              <h3 className="text-2xl font-bold text-black mb-4 font-header">Security Features Detection</h3>
              <p className="text-black font-body mb-4">
                Identifies multiple security features:
              </p>
              <ul className="text-black font-body space-y-2">
                <li>• Watermarks</li>
                <li>• Security threads</li>
                <li>• Holograms</li>
                <li>• Microprinting</li>
                <li>• Color-shifting ink</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* How It Works */}
      <div className="bg-orange border-t-4 border-black">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-4xl font-bold text-black text-center mb-12 font-title">
              How It Works
            </h2>
            
            <div className="space-y-8">
              <div className="bg-cream rounded-xl p-6 border-2 border-black">
                <div className="flex items-start gap-4">
                  <div className="bg-orange-dark text-white rounded-full w-12 h-12 flex items-center justify-center font-bold text-xl font-button flex-shrink-0">
                    1
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-black mb-2 font-header">Upload or Capture</h3>
                    <p className="text-black font-body">
                      Upload an image of the Indian currency note or use your device's camera to capture it live
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-cream rounded-xl p-6 border-2 border-black">
                <div className="flex items-start gap-4">
                  <div className="bg-orange-dark text-white rounded-full w-12 h-12 flex items-center justify-center font-bold text-xl font-button flex-shrink-0">
                    2
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-black mb-2 font-header">AI Analysis</h3>
                    <p className="text-black font-body">
                      Our advanced AI system analyzes the image to detect the denomination and verify authenticity
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-cream rounded-xl p-6 border-2 border-black">
                <div className="flex items-start gap-4">
                  <div className="bg-orange-dark text-white rounded-full w-12 h-12 flex items-center justify-center font-bold text-xl font-button flex-shrink-0">
                    3
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-black mb-2 font-header">Get Results</h3>
                    <p className="text-black font-body">
                      Receive detailed results including denomination, authenticity status, confidence score, and detected security features
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Supported Denominations */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold text-black text-center mb-12 font-title">
            Supported Denominations
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[10, 20, 50, 100, 200, 500, 2000].map((amount) => (
              <div key={amount} className="bg-orange rounded-xl p-6 text-center border-2 border-black hover:scale-105 transition-transform">
                <div className="text-4xl font-bold text-black font-stats">₹{amount}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-orange border-t-4 border-black">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-4xl font-bold text-black mb-6 font-title">
              Ready to Get Started?
            </h2>
            <p className="text-xl text-black mb-8 font-body">
              Start detecting and validating Indian currency notes in seconds
            </p>
            <Link
              to="/detection"
              className="inline-block bg-orange-dark text-white font-bold py-4 px-12 rounded-lg hover:bg-orange-light transition-all transform hover:scale-105 shadow-lg text-lg font-button touch-manipulation min-h-[44px]"
            >
              Try It Now →
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

