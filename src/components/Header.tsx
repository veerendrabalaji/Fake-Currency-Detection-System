import { Link, useLocation } from 'react-router-dom'
import { useState, useEffect, useRef } from 'react'

export default function Header() {
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  const isActive = (path: string) => location.pathname === path

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen)
  }

  const closeMobileMenu = () => {
    setMobileMenuOpen(false)
  }

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMobileMenuOpen(false)
      }
    }

    if (mobileMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [mobileMenuOpen])

  // Close menu when route changes
  useEffect(() => {
    setMobileMenuOpen(false)
  }, [location.pathname])

  return (
    <header className="bg-orange shadow-lg sticky top-0 z-50" ref={menuRef}>
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2" onClick={closeMobileMenu}>
            <span className="text-2xl">🇮🇳</span>
            <span className="text-xl font-bold text-black font-title">Indian Note Detector</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-1 font-header">
            <Link
              to="/"
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                isActive('/')
                  ? 'bg-orange-dark text-white shadow-md'
                  : 'text-black hover:bg-orange-light hover:text-white'
              }`}
            >
              Home
            </Link>
            <Link
              to="/detection"
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                isActive('/detection')
                  ? 'bg-orange-dark text-white shadow-md'
                  : 'text-black hover:bg-orange-light hover:text-white'
              }`}
            >
              Detection
            </Link>
            <Link
              to="/history"
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                isActive('/history')
                  ? 'bg-orange-dark text-white shadow-md'
                  : 'text-black hover:bg-orange-light hover:text-white'
              }`}
            >
              History
            </Link>
            <Link
              to="/statistics"
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                isActive('/statistics')
                  ? 'bg-orange-dark text-white shadow-md'
                  : 'text-black hover:bg-orange-light hover:text-white'
              }`}
            >
              Statistics
            </Link>
            <Link
              to="/about"
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                isActive('/about')
                  ? 'bg-orange-dark text-white shadow-md'
                  : 'text-black hover:bg-orange-light hover:text-white'
              }`}
            >
              About
            </Link>
          </nav>

          {/* Mobile Menu Button */}
          <button 
            onClick={toggleMobileMenu}
            className="md:hidden text-black p-3 hover:bg-orange-light rounded-lg transition-colors touch-manipulation"
            aria-label="Toggle menu"
            type="button"
          >
            {mobileMenuOpen ? (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile Navigation Menu */}
        {mobileMenuOpen && (
          <nav className="md:hidden py-4 border-t border-orange-dark font-header">
            <div className="flex flex-col space-y-2">
              <Link
                to="/"
                onClick={closeMobileMenu}
                className={`px-4 py-4 rounded-lg font-semibold transition-all touch-manipulation ${
                  isActive('/')
                    ? 'bg-orange-dark text-white shadow-md'
                    : 'text-black hover:bg-orange-light hover:text-white active:bg-orange-light'
                }`}
              >
                Home
              </Link>
              <Link
                to="/detection"
                onClick={closeMobileMenu}
                className={`px-4 py-4 rounded-lg font-semibold transition-all touch-manipulation ${
                  isActive('/detection')
                    ? 'bg-orange-dark text-white shadow-md'
                    : 'text-black hover:bg-orange-light hover:text-white active:bg-orange-light'
                }`}
              >
                Detection
              </Link>
              <Link
                to="/history"
                onClick={closeMobileMenu}
                className={`px-4 py-4 rounded-lg font-semibold transition-all touch-manipulation ${
                  isActive('/history')
                    ? 'bg-orange-dark text-white shadow-md'
                    : 'text-black hover:bg-orange-light hover:text-white active:bg-orange-light'
                }`}
              >
                History
              </Link>
              <Link
                to="/statistics"
                onClick={closeMobileMenu}
                className={`px-4 py-4 rounded-lg font-semibold transition-all touch-manipulation ${
                  isActive('/statistics')
                    ? 'bg-orange-dark text-white shadow-md'
                    : 'text-black hover:bg-orange-light hover:text-white active:bg-orange-light'
                }`}
              >
                Statistics
              </Link>
              <Link
                to="/about"
                onClick={closeMobileMenu}
                className={`px-4 py-4 rounded-lg font-semibold transition-all touch-manipulation ${
                  isActive('/about')
                    ? 'bg-orange-dark text-white shadow-md'
                    : 'text-black hover:bg-orange-light hover:text-white active:bg-orange-light'
                }`}
              >
                About
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  )
}

