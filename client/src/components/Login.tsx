import { BookOpen, MessageSquarePlus } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import type { FormEvent } from 'react'

import './Auth.css'
import { login } from '../services/authentication'

function Login({ onAuthenticated }: { onAuthenticated: () => void }) {
  const router = useNavigate()

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '').trim()
    const password = String(form.get('password') ?? '')

    await login({ email, password })
    onAuthenticated()
    router('/')
  }

  return (
    <main className="auth-page">
      <section aria-labelledby="login-title" className="auth-card">
        <div className="auth-brand">
          <span aria-hidden="true" className="auth-brand-mark">
            <MessageSquarePlus size={19} strokeWidth={2.2} />
          </span>
          <span>ResolveDesk AI</span>
        </div>

        <div className="auth-heading">
          <span aria-hidden="true" className="auth-heading-icon">
            <BookOpen size={20} />
          </span>
          <h1 id="login-title">Welcome back</h1>
          <p>Sign in to continue to your workspace.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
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
              autoComplete="current-password"
              name="password"
              placeholder="Enter your password"
              type="password"
              minLength={8}
              maxLength={128}
              required
            />
          </label>

          <button className="auth-submit" type="submit">Log in</button>
        </form>

        <p className="auth-switch">
          New user? <Link to="/register">Register</Link>
        </p>
      </section>
    </main>
  )
}

export default Login
