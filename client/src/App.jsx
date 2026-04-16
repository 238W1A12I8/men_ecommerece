import React from 'react'
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Register from './components/Register'
import Login from './components/Login'
import { AUTH_TOKEN_KEY, AUTH_USER_KEY } from './constants/auth'
import http from './api/http'
import './App.css'

function loadStoredAuth() {
  const storedToken = localStorage.getItem(AUTH_TOKEN_KEY)
  const storedUser = localStorage.getItem(AUTH_USER_KEY)

  if (!storedToken || !storedUser) {
    return {
      token: '',
      user: null,
    }
  }

  try {
    return {
      token: storedToken,
      user: JSON.parse(storedUser),
    }
  } catch {
    localStorage.removeItem(AUTH_TOKEN_KEY)
    localStorage.removeItem(AUTH_USER_KEY)

    return {
      token: '',
      user: null,
    }
  }
}

function Home() {
  return (
    <main className='home-page'>
      <section className='hero-section'>
        <p className='hero-badge'>VR E-Commerce</p>
        <h1>Shop smarter with an immersive storefront</h1>
        <p className='hero-subtitle'>
          Explore products in a modern and simple shopping experience built for speed.
        </p>
        <div className='hero-actions'>
          <Link to='/register' className='primary-btn'>
            Get Started
          </Link>
          <a href='#features' className='secondary-btn'>
            View Features
          </a>
        </div>
      </section>

      <section id='features' className='features-grid'>
        <article className='feature-card'>
          <h3>Clean Catalog View</h3>
          <p>Browse products quickly with a clear and distraction-free layout.</p>
        </article>
        <article className='feature-card'>
          <h3>Fast Registration</h3>
          <p>Create your account in seconds and start discovering products.</p>
        </article>
        <article className='feature-card'>
          <h3>Responsive Design</h3>
          <p>Enjoy a smooth experience across desktop, tablet, and mobile devices.</p>
        </article>
      </section>
    </main>
  )
}

function Account({ user, isLoading, errorMessage, onProfileUpdated, onAuthExpired }) {
  const [username, setUsername] = useState(user?.username || '')
  const [email, setEmail] = useState(user?.email || '')
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber || '')
  const [isSaving, setIsSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')
  const [saveError, setSaveError] = useState('')

  useEffect(() => {
    setUsername(user?.username || '')
    setEmail(user?.email || '')
    setPhoneNumber(user?.phoneNumber || '')
  }, [user])

  const handleProfileSave = async (event) => {
    event.preventDefault()

    if (!username || !email || !phoneNumber) {
      setSaveError('All profile fields are required')
      return
    }

    try {
      setIsSaving(true)
      setSaveError('')
      setSaveMessage('')

      const response = await http.put('/me', {
        username,
        email,
        phoneNumber,
      })

      onProfileUpdated(response.data.user)
      setSaveMessage(response.data.message || 'Profile updated successfully')
    } catch (error) {
      if (error.response?.status === 401) {
        onAuthExpired()
        return
      }

      setSaveError(error.response?.data?.message || 'Unable to update profile')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <main className='auth-page'>
      <section className='auth-card'>
        <div className='auth-header'>
          <p className='auth-badge'>Your profile</p>
          <h1>Account</h1>
          <p>You are signed in and your session is active.</p>
        </div>

        <form className='account-grid' onSubmit={handleProfileSave}>
          {isLoading && <p className='account-state'>Loading latest profile...</p>}
          {errorMessage && <p className='account-state account-state-error'>{errorMessage}</p>}

          {saveMessage && <p className='account-state account-state-success'>{saveMessage}</p>}
          {saveError && <p className='account-state account-state-error'>{saveError}</p>}

          <div className='field-group'>
            <label htmlFor='account-username' className='form-label'>Username</label>
            <input
              id='account-username'
              type='text'
              className='form-input'
              value={username}
              onChange={(event) => setUsername(event.target.value)}
            />
          </div>

          <div className='field-group'>
            <label htmlFor='account-email' className='form-label'>Email</label>
            <input
              id='account-email'
              type='email'
              className='form-input'
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          <div className='field-group'>
            <label htmlFor='account-phone' className='form-label'>Phone Number</label>
            <input
              id='account-phone'
              type='tel'
              className='form-input'
              value={phoneNumber}
              onChange={(event) => setPhoneNumber(event.target.value)}
            />
          </div>

          <div className='account-actions'>
            <button type='submit' className='auth-submit' disabled={isSaving || isLoading}>
              {isSaving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </section>
    </main>
  )
}

function ProtectedRoute({ isAuthenticated, children }) {
  if (!isAuthenticated) {
    return <Navigate to='/login' replace />
  }

  return children
}

export default function App() {
  const [authToken, setAuthToken] = useState('')
  const [currentUser, setCurrentUser] = useState(null)
  const [isProfileLoading, setIsProfileLoading] = useState(false)
  const [profileError, setProfileError] = useState('')

  useEffect(() => {
    const storedAuth = loadStoredAuth()
    setAuthToken(storedAuth.token)
    setCurrentUser(storedAuth.user)
  }, [])

  const handleLoginSuccess = ({ token, user }) => {
    localStorage.setItem(AUTH_TOKEN_KEY, token)
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user))
    setAuthToken(token)
    setCurrentUser(user)
    setProfileError('')
  }

  const handleProfileUpdated = (user) => {
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user))
    setCurrentUser(user)
  }

  const handleLogout = () => {
    localStorage.removeItem(AUTH_TOKEN_KEY)
    localStorage.removeItem(AUTH_USER_KEY)
    setAuthToken('')
    setCurrentUser(null)
    setProfileError('')
  }

  useEffect(() => {
    if (!authToken) {
      setIsProfileLoading(false)
      return
    }

    let isSubscribed = true

    const loadCurrentUser = async () => {
      setIsProfileLoading(true)
      setProfileError('')

      try {
        const response = await http.get('/me')

        if (!isSubscribed) {
          return
        }

        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(response.data.user))
        setCurrentUser(response.data.user)
      } catch (error) {
        if (!isSubscribed) {
          return
        }

        if (error.response?.status === 401) {
          handleLogout()
          return
        }

        setProfileError(error.response?.data?.message || 'Failed to load profile details')
      } finally {
        if (isSubscribed) {
          setIsProfileLoading(false)
        }
      }
    }

    loadCurrentUser()

    return () => {
      isSubscribed = false
    }
  }, [authToken])

  useEffect(() => {
    if (!profileError) {
      return
    }

    const clearErrorTimer = setTimeout(() => {
      setProfileError('')
    }, 5000)

    return () => clearTimeout(clearErrorTimer)
  }, [profileError])

  const isAuthenticated = Boolean(authToken)

  return (
    <BrowserRouter>
      <Navbar isAuthenticated={isAuthenticated} onLogout={handleLogout} />
      <Routes>
        <Route path='/' element={<Home />} />
        <Route
          path='/register'
          element={
            isAuthenticated ? (
              <Navigate to='/account' replace />
            ) : (
              <Register onLoginSuccess={handleLoginSuccess} />
            )
          }
        />
        <Route
          path='/login'
          element={
            isAuthenticated ? (
              <Navigate to='/account' replace />
            ) : (
              <Login onLoginSuccess={handleLoginSuccess} />
            )
          }
        />
        <Route
          path='/account'
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <Account
                user={currentUser}
                isLoading={isProfileLoading}
                errorMessage={profileError}
                onProfileUpdated={handleProfileUpdated}
                onAuthExpired={handleLogout}
              />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}