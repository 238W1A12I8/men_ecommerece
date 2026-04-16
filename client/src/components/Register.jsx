import React from 'react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import http from '../api/http'

export default function Register({ onLoginSuccess }) {
    const [username, setUsername] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [phoneNumber, setPhoneNumber] = useState('')
    const navigate = useNavigate()

    const handleRegister = async (event) => {
        event.preventDefault()

        try {
            await http.post('/register', {
                username,
                password,
                email,
                phoneNumber,
            })

            const loginResponse = await http.post('/login', {
                email,
                password,
            })

            onLoginSuccess({
                token: loginResponse.data.token,
                user: loginResponse.data.user,
            })

            alert('Registration successful')
            setUsername('')
            setEmail('')
            setPassword('')
            setPhoneNumber('')
            navigate('/account')
        } catch (error) {
            alert(error.response?.data?.message || 'Registration failed')
        }
    }

  return (
        <main className='auth-page'>
            <section className='auth-card'>
                <div className='auth-header'>
                    <p className='auth-badge'>Create account</p>
                    <h1>Register</h1>
                    <p>Join the store and create your profile in a few quick steps.</p>
                </div>

                <form className='auth-form' onSubmit={handleRegister}>
                    <div className='field-group'>
                        <label htmlFor='username' className='form-label'>Username</label>
                        <input
                            id='username'
                            type='text'
                            className='form-input'
                            value={username}
                            onChange={(event) => setUsername(event.target.value)}
                        />
                    </div>

                    <div className='field-group'>
                        <label htmlFor='email' className='form-label'>Email</label>
                        <input
                            id='email'
                            type='email'
                            className='form-input'
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                        />
                    </div>

                    <div className='field-group'>
                        <label htmlFor='password' className='form-label'>Password</label>
                        <input
                            id='password'
                            type='password'
                            className='form-input'
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                        />
                    </div>

                    <div className='field-group'>
                        <label htmlFor='phoneNumber' className='form-label'>Phone Number</label>
                        <input
                            id='phoneNumber'
                            type='tel'
                            className='form-input'
                            value={phoneNumber}
                            onChange={(event) => setPhoneNumber(event.target.value)}
                        />
                    </div>

                    <button type='submit' className='auth-submit'>
                        Register
                    </button>
                </form>
            </section>
        </main>
  )
}