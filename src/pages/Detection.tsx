import { useState, useRef, useEffect } from 'react'
import { API_URL } from '../config'

interface DetectionResult {
  id: number
  is_authentic: boolean
  amount: number
  currency: string
  message: string
  confidence_score: number
  amount_confidence: number
  image_quality: number
  security_features: string[]
  validation_details: string
}

export default function Detection() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [result, setResult] = useState<DetectionResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [useCamera, setUseCamera] = useState(false)
  const [cameraActive, setCameraActive] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      setResult(null)
      setError(null)
      
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const startCamera = async () => {
    try {
      // Check if getUserMedia is available
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError('Camera is not supported in this browser. Please use a modern browser or ensure you are using HTTPS/localhost.')
        return
      }

      // Check if we're on HTTPS or localhost (required for camera access)
      const isSecure = window.location.protocol === 'https:' || 
                       window.location.hostname === 'localhost' || 
                       window.location.hostname === '127.0.0.1'
      
      if (!isSecure) {
        setError('Camera access requires HTTPS. Please use https:// or localhost.')
        return
      }

      // Stop any existing stream first
      stopCamera()

      // Wait a bit for video element to be ready
      await new Promise(resolve => setTimeout(resolve, 100))

      const constraints = {
        video: {
          facingMode: 'environment', // Use back camera on mobile
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      }

      const stream = await navigator.mediaDevices.getUserMedia(constraints)
      streamRef.current = stream
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        // Wait for video to be ready
        videoRef.current.onloadedmetadata = () => {
          if (videoRef.current) {
            videoRef.current.play().then(() => {
              setCameraActive(true)
              setError(null)
            }).catch(err => {
              console.error('Error playing video:', err)
              setError('Failed to start camera preview.')
            })
          }
        }
      } else {
        // If video element not ready, wait and try again
        setTimeout(() => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream
            videoRef.current.play().then(() => {
              setCameraActive(true)
              setError(null)
            })
          }
        }, 200)
      }
    } catch (err: any) {
      console.error('Camera error:', err)
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setError('Camera permission denied. Please allow camera access and try again.')
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setError('No camera found. Please connect a camera device.')
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        setError('Camera is already in use by another application.')
      } else {
        setError(`Failed to access camera: ${err.message || 'Unknown error'}`)
      }
      setCameraActive(false)
    }
  }

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
    setCameraActive(false)
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
  }

  const capturePhoto = () => {
    if (videoRef.current && videoRef.current.videoWidth > 0 && videoRef.current.videoHeight > 0) {
      const canvas = document.createElement('canvas')
      canvas.width = videoRef.current.videoWidth
      canvas.height = videoRef.current.videoHeight
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0)
        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], 'camera-capture.jpg', { type: 'image/jpeg' })
            setSelectedFile(file)
            setPreview(canvas.toDataURL('image/jpeg'))
            setResult(null)
            setError(null)
            stopCamera()
            setUseCamera(false)
          } else {
            setError('Failed to capture photo. Please try again.')
          }
        }, 'image/jpeg', 0.9)
      } else {
        setError('Failed to capture photo. Canvas context not available.')
      }
    } else {
      setError('Camera not ready. Please wait for the camera to start.')
    }
  }

  useEffect(() => {
    return () => {
      stopCamera()
    }
  }, [])

  const toggleCameraMode = async () => {
    if (useCamera) {
      stopCamera()
      setUseCamera(false)
    } else {
      setUseCamera(true)
      setError(null)
      // Wait for component to render video element before starting camera
      setTimeout(() => {
        startCamera()
      }, 50)
    }
  }

  const handleDetect = async () => {
    if (!selectedFile) {
      setError('Please select an image first')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append('file', selectedFile)

      const response = await fetch(`${API_URL}/detect-note`, {
        method: 'POST',
        body: formData,
        // Don't set Content-Type header, let browser set it with boundary for FormData
      })

      if (!response.ok) {
        const errorText = await response.text()
        let errorMessage = `Failed to detect note (Status: ${response.status})`
        
        try {
          const errorJson = JSON.parse(errorText)
          errorMessage = errorJson.detail || errorJson.message || errorMessage
        } catch {
          errorMessage = errorText || errorMessage
        }
        
        throw new Error(errorMessage)
      }

      const data = await response.json()
      setResult(data)
    } catch (err) {
      if (err instanceof TypeError && err.message.includes('fetch')) {
        setError('Network error: Unable to connect to the server. Please check if the backend is running and accessible.')
      } else {
        setError(err instanceof Error ? err.message : 'An error occurred while detecting the note')
      }
      console.error('Detection error:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex-1 bg-cream min-h-screen py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          {/* Page Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-black mb-2 font-title">Note Detection</h1>
            <p className="text-black text-lg font-body">Upload an image to detect and validate Indian currency notes</p>
          </div>

          {/* Main Detection Card */}
          <div className="bg-orange rounded-2xl shadow-xl p-8 mb-6 font-body">
            <h2 className="text-2xl font-bold text-black mb-6 font-header">Upload Note Image</h2>

            {/* Mode Toggle */}
            <div className="mb-6 flex gap-4">
              <button
                onClick={() => {
                  if (useCamera) {
                    stopCamera()
                    setUseCamera(false)
                  }
                }}
                className={`flex-1 py-4 px-4 rounded-lg font-semibold transition-all font-button touch-manipulation min-h-[44px] ${
                  !useCamera
                    ? 'bg-orange-dark text-white shadow-md'
                    : 'bg-cream text-black border-2 border-black hover:bg-orange-light active:bg-orange-light'
                }`}
              >
                📁 Upload File
              </button>
              <button
                onClick={toggleCameraMode}
                className={`flex-1 py-4 px-4 rounded-lg font-semibold transition-all font-button touch-manipulation min-h-[44px] ${
                  useCamera
                    ? 'bg-orange-dark text-white shadow-md'
                    : 'bg-cream text-black border-2 border-black hover:bg-orange-light active:bg-orange-light'
                }`}
              >
                📷 Use Camera
              </button>
            </div>

            {/* File Upload Mode */}
            {!useCamera && (
              <div className="mb-6">
                <label className="block mb-2 text-sm font-medium text-black font-special">
                  Select Image
                </label>
                <div className="border-2 border-dashed border-black rounded-lg p-8 text-center hover:border-orange-dark transition-colors bg-cream">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                    id="file-input"
                  />
                  <label
                    htmlFor="file-input"
                    className="cursor-pointer flex flex-col items-center"
                  >
                    <svg
                      className="w-16 h-16 text-black mb-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                      />
                    </svg>
                    <span className="text-lg font-semibold text-black font-body">
                      {selectedFile ? selectedFile.name : 'Click to upload image'}
                    </span>
                    <span className="text-sm text-black mt-2 font-body">PNG, JPG, JPEG up to 10MB</span>
                  </label>
                </div>
              </div>
            )}

            {/* Camera Mode */}
            {useCamera && (
              <div className="mb-6">
                <label className="block mb-2 text-sm font-medium text-black font-special">
                  Camera Preview
                </label>
                <div className="border-2 border-black rounded-lg p-4 bg-cream">
                  {/* Always render video element so ref is available */}
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className={`w-full rounded-lg ${cameraActive ? '' : 'hidden'}`}
                    style={{ maxHeight: '400px', objectFit: 'contain' }}
                  />
                  
                  {cameraActive ? (
                    <div className="mt-4 flex gap-4">
                      <button
                        onClick={capturePhoto}
                        className="flex-1 bg-orange-dark text-white font-bold py-4 px-6 rounded-lg hover:bg-orange-light active:bg-orange-light transition-all font-button touch-manipulation min-h-[44px]"
                      >
                        📸 Capture Photo
                      </button>
                      <button
                        onClick={stopCamera}
                        className="px-6 py-4 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 active:bg-red-800 transition-all font-button touch-manipulation min-h-[44px]"
                      >
                        Stop
                      </button>
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <p className="text-black font-semibold mb-4">
                        {error ? error : 'Click to start camera'}
                      </p>
                      <button
                        onClick={startCamera}
                        className="bg-orange-dark text-white font-bold py-4 px-6 rounded-lg hover:bg-orange-light active:bg-orange-light transition-all font-button touch-manipulation min-h-[44px]"
                      >
                        {error ? 'Try Again' : 'Start Camera'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Preview */}
            {preview && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-black mb-3">Preview</h3>
                <div className="bg-cream rounded-lg p-4 border-2 border-black">
                  <img
                    src={preview}
                    alt="Preview"
                    className="w-full h-64 object-contain rounded-lg"
                  />
                </div>
              </div>
            )}

            {/* Detect Button */}
            <button
              onClick={handleDetect}
              disabled={!selectedFile || loading}
              className="w-full bg-orange-dark text-white font-bold py-4 px-6 rounded-lg hover:bg-orange-light disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105 shadow-lg text-lg font-button"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Detecting...
                </span>
              ) : (
                'Detect Note'
              )}
            </button>

            {/* Error Message */}
            {error && (
              <div className="mt-4 p-4 bg-red-100 border-2 border-red-500 text-red-800 rounded-lg">
                <p className="font-semibold">{error}</p>
              </div>
            )}
          </div>

          {/* Result Card */}
          {result && (
            <div className="bg-orange rounded-2xl shadow-xl p-8 font-body">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-black font-header">Detection Result</h2>
                <span
                  className={`px-6 py-2 rounded-full text-white font-bold text-lg ${
                    result.is_authentic
                      ? 'bg-green-600'
                      : 'bg-red-600'
                  }`}
                >
                  {result.is_authentic ? '✓ Authentic' : '✗ Fake'}
                </span>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-cream rounded-lg p-6 border-2 border-black">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-black font-semibold">Amount:</span>
                      <span className="text-3xl font-bold text-black">
                        ₹{result.amount}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-black font-semibold">Currency:</span>
                      <span className="text-xl font-semibold text-black">
                        {result.currency}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-black font-semibold">Confidence:</span>
                      <span className="text-xl font-semibold text-black">
                        {result.confidence_score}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-black font-semibold">Image Quality:</span>
                      <span className="text-xl font-semibold text-black">
                        {result.image_quality}%
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-cream rounded-lg p-6 border-2 border-black">
                  <h3 className="font-bold text-black mb-3">Security Features</h3>
                  <ul className="space-y-2">
                    {result.security_features.length > 0 ? (
                      result.security_features.map((feature, idx) => (
                        <li key={idx} className="text-black flex items-center">
                          <span className="text-green-600 mr-2">✓</span>
                          {feature}
                        </li>
                      ))
                    ) : (
                      <li className="text-black">No features detected</li>
                    )}
                  </ul>
                </div>
              </div>

              <div className="mt-6 bg-cream rounded-lg p-6 border-2 border-black">
                <h3 className="font-bold text-black mb-2">Validation Details</h3>
                <p className="text-black">{result.validation_details}</p>
              </div>

              <div className="mt-6 bg-cream rounded-lg p-4 border-2 border-black">
                <p className="text-lg font-semibold text-black text-center">
                  {result.message}
                </p>
              </div>
            </div>
          )}

          {/* Info Section */}
              <div className="mt-8 bg-orange rounded-2xl shadow-xl p-6 border-2 border-black font-body">
            <h3 className="text-xl font-bold text-black mb-4 font-special">ℹ️ Supported Denominations</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[10, 20, 50, 100, 200, 500, 2000].map((amount) => (
                <div key={amount} className="bg-cream rounded-lg p-3 text-center border-2 border-black">
                  <span className="text-2xl font-bold text-black">₹{amount}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

