import React from 'react'
import { Link } from 'react-router-dom'

export default function Navbar({ isAuthenticated, onLogout }) {
  return (
    <header className='top-nav'>
      <div className='nav-content'>
        <Link to='/' className='brand'>
          VR Store
        </Link>
        <nav className='nav-links'>
          <Link to='/'>Home</Link>
          {isAuthenticated ? (
            <>
              <Link to='/account'>Account</Link>
              <button type='button' className='logout-btn' onClick={onLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to='/register'>Register</Link>
              <Link to='/login'>Login</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}