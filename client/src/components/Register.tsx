import { MessageSquarePlus } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import type { FormEvent } from 'react'

import './Auth.css'
import { register } from '../services/authentication'

function Register() {
  const navigate = useNavigate()

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const form = new FormData(event.currentTarget)
    const userName = String(form.get('username') ?? '').trim()
    const email = String(form.get('email') ?? '').trim()
    const password = String(form.get('password') ?? '')

    await register({ userName, email, password })
    navigate('/login')
  }

  return (
    <main className="auth-page">
      <section aria-labelledby="register-title" className="auth-card">
        <div className="auth-brand">
          <span aria-hidden="true" className="auth-brand-mark">
            <MessageSquarePlus size={19} strokeWidth={2.2} />
          </span>
          <span>ResolveDesk AI</span>
        </div>

        <div className="auth-heading">
          <h1 id="register-title">Create your account</h1>
          <p>Register to get started with your workspace.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="auth-field">
            <span>Username</span>
            <input
              autoComplete="username"
              name="username"
              placeholder="Choose a username"
              type="text"
              required
            />
          </label>

          <label className="auth-field">
            <span>Email</span>
            <input
              autoComplete="email"
              name="email"
              placeholder="you@example.com"
              type="email"
              required
            />
          </label>

          <label className="auth-field">
            <span>Password</span>
            <input
              autoComplete="new-password"
              name="password"
              placeholder="Create a password"
              type="password"
              minLength={8}
              maxLength={128}
              required
            />
          </label>

          <button className="auth-submit" type="submit">Register</button>
        </form>

        <p className="auth-switch">
          Already registered? <Link to="/login">Log in</Link>
        </p>
      </section>
    </main>
  )
}

export default Register
