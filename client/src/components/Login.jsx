import React from 'react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import http from '../api/http'

export default function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()

  const handleLogin = async (event) => {
    event.preventDefault()

    try {
      const response = await http.post('/login', {
        email,
        password,
      })

      onLoginSuccess({
        token: response.data.token,
        user: response.data.user,
      })

      alert('Login successful')
      setEmail('')
      setPassword('')
      navigate('/account')
    } catch (error) {
      alert(error.response?.data?.message || 'Login failed')
    }
  }

  return (
    <main className='auth-page'>
      <section className='auth-card'>
        <div className='auth-header'>
          <p className='auth-badge'>Welcome back</p>
          <h1>Login</h1>
          <p>Sign in to continue shopping and manage your account.</p>
        </div>

        <form className='auth-form' onSubmit={handleLogin}>
          <div className='field-group'>
            <label htmlFor='login-email' className='form-label'>Email</label>
            <input
              id='login-email'
              type='email'
              className='form-input'
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          <div className='field-group'>
            <label htmlFor='login-password' className='form-label'>Password</label>
            <input
              id='login-password'
              type='password'
              className='form-input'
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>

          <button type='submit' className='auth-submit'>
            Login
          </button>
        </form>
      </section>
    </main>
  )
}
