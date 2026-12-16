import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Spinner } from '../components/ui.jsx'
import AuthLayout from '../components/AuthLayout.jsx'
import { useAuth } from '../context/AuthContext.jsx'

// The email confirmation link lands here. Supabase signs the user in from the link,
// and AuthProvider picks the session up, so this page only has to greet them.
export default function Welcome() {
  const { user, loading } = useAuth()
  // Captured once: Supabase removes the URL hash after it has been read.
  const [linkError] = useState(() => {
    const params = new URLSearchParams(window.location.hash.replace(/^#/, ''))
    const message = params.get('error_description')
    return message ? message.replace(/\+/g, ' ') : ''
  })

  if (loading) return <div className="db db-notfound"><Spinner label="Confirming your email" /></div>

  if (!user) {
    return (
      <AuthLayout
        title="This link didn’t work"
        subtitle={linkError || 'The confirmation link is invalid or has expired.'}
        footer={<>Need a new one? <Link to="/signup">Sign up again</Link> or <Link to="/login">log in</Link></>}
      >
        <p className="auth-hint">If you already confirmed your email, just log in.</p>
      </AuthLayout>
    )
  }

  const first = (user.name || '').trim().split(/\s+/)[0]

  return (
    <AuthLayout
      title={first ? `Welcome to Web Portfolio, ${first}!` : 'Welcome to Web Portfolio!'}
      subtitle="Your email is confirmed and you’re signed in. Let’s turn your resume into a website."
      footer={<>Just want to look around? <Link to="/dashboard">Open your dashboard</Link></>}
    >
      <Link to="/dashboard/create" className="auth-submit" style={{ width: '100%' }}>Create my first portfolio</Link>
    </AuthLayout>
  )
}
