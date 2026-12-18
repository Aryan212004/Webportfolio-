import LegalLayout from './legal/LegalLayout'
import { APP_NAME, SUPPORT_EMAIL, SITE_URL } from './legal/legalConfig'

export default function PrivacyPolicy() {
  return (
    <LegalLayout title="Privacy Policy">
      <p>
        This Privacy Policy explains how {APP_NAME} ("we", "us", "our") collects, uses and
        protects your information when you use our website at {SITE_URL} and our portfolio
        builder service (the "Service"). By using the Service you agree to this policy.
      </p>

      <h2>1. Information we collect</h2>
      <ul>
        <li>
          <strong>Account information:</strong> your full name, email address and password
          (passwords are stored in hashed form by our authentication provider; we never see
          them in plain text).
        </li>
        <li>
          <strong>Google sign-in:</strong> if you choose "Sign up with Google", we receive your
          name, email address and profile picture from Google. We do not receive your Google
          password.
        </li>
        <li>
          <strong>Resume and portfolio content:</strong> the resume you upload and the details
          you add or edit (work experience, education, skills, projects, contact links and
          similar content), plus the template and settings you choose.
        </li>
        <li>
          <strong>Technical data:</strong> basic information such as browser type, device and
          IP address that is generated when you connect to our hosting and authentication
          providers.
        </li>
      </ul>

      <h2>2. How we use your information</h2>
      <ul>
        <li>To create and manage your account and sign you in.</li>
        <li>To turn your resume into a portfolio and let you edit, preview and publish it.</li>
        <li>To send essential emails such as account confirmation and password reset.</li>
        <li>To respond to support requests and keep the Service secure and working.</li>
      </ul>
      <p>We do not sell your personal information and we do not use it for advertising.</p>

      <h2>3. Published portfolios are public</h2>
      <p>
        When you publish a portfolio, its content becomes publicly accessible on the internet at
        your {APP_NAME} link. Do not include information in a published portfolio that you do
        not want others to see. You can unpublish or delete your portfolio at any time.
      </p>

      <h2>4. Google user data</h2>
      <p>
        We use Google sign-in only to authenticate you and to read your basic profile (name,
        email, profile picture). We use this data solely to provide and improve the Service's
        features for you. Our use and transfer of information received from Google APIs adheres
        to the Google API Services User Data Policy, including the Limited Use requirements.
      </p>

      <h2>5. Service providers</h2>
      <p>We rely on trusted third parties to run the Service:</p>
      <ul>
        <li>Supabase, for authentication and data storage.</li>
        <li>Google, for optional Google sign-in.</li>
        <li>GitHub Pages, for website hosting.</li>
      </ul>
      <p>
        These providers process data only as needed to provide their services and under their own
        privacy policies. Your data may be processed in countries other than your own.
      </p>

      <h2>6. Resume processing</h2>
      <p>
        Parsing of your uploaded resume is performed to extract text so we can pre-fill your
        portfolio. The extracted details are saved to your account so you can edit them.
      </p>

      <h2>7. Cookies and local storage</h2>
      <p>
        We use browser storage (such as local storage and cookies) to keep you signed in and
        remember your session. We do not use advertising cookies.
      </p>

      <h2>8. Data retention and deletion</h2>
      <p>
        We keep your data for as long as your account is active. You can request deletion of
        your account and associated data at any time by emailing{' '}
        <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. We will act on verified
        requests within a reasonable time, except where we must retain certain data by law.
      </p>

      <h2>9. Your rights</h2>
      <p>
        You may request access to, correction of, or deletion of your personal data, and you may
        withdraw consent for processing, by contacting us at the email below. You can also edit
        most of your information directly in your account.
      </p>

      <h2>10. Security</h2>
      <p>
        We use reasonable technical and organizational measures to protect your data, including
        encrypted connections (HTTPS) and hashed passwords. No online service can be guaranteed
        to be completely secure.
      </p>

      <h2>11. Children</h2>
      <p>
        The Service is not intended for anyone under 18. We do not knowingly collect personal
        data from children. If you believe a child has given us data, contact us and we will
        delete it.
      </p>

      <h2>12. Changes to this policy</h2>
      <p>
        We may update this policy from time to time. The "Last updated" date at the top shows the
        latest version. Continued use of the Service after changes means you accept the updated
        policy.
      </p>

      <h2>13. Contact us</h2>
      <p>
        Questions or requests about privacy? Email us at{' '}
        <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
      </p>
    </LegalLayout>
  )
}