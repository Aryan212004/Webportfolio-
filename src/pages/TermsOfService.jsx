import { Link } from 'react-router-dom'
import LegalLayout from './legal/LegalLayout'
import { APP_NAME, SUPPORT_EMAIL, SITE_URL, OPERATOR_LOCATION } from './legal/legalConfig'

export default function TermsOfService() {
  return (
    <LegalLayout title="Terms of Service">
      <p>
        Welcome to {APP_NAME}. These Terms of Service ("Terms") govern your use of our website at{' '}
        {SITE_URL} and our portfolio builder service (the "Service"). By creating an account or
        using the Service, you agree to these Terms and our{' '}
        <Link to="/privacy">Privacy Policy</Link>. If you do not agree, please do not use the
        Service.
      </p>

      <h2>1. The Service</h2>
      <p>
        {APP_NAME} lets you upload a resume, choose a template, edit your details and publish a
        personal portfolio website at a {APP_NAME} link. We may add, change or remove features at
        any time.
      </p>

      <h2>2. Eligibility and accounts</h2>
      <ul>
        <li>You must be at least 18 years old to use the Service.</li>
        <li>You must provide accurate information and keep your login details secure.</li>
        <li>You are responsible for all activity under your account.</li>
        <li>
          Tell us promptly at <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> if you
          suspect unauthorized access.
        </li>
      </ul>

      <h2>3. Your content</h2>
      <p>
        You keep ownership of the resume and content you upload or publish ("Your Content"). You
        give us a limited, non-exclusive licence to store, process and display Your Content solely
        to operate the Service for you, including showing your published portfolio publicly. You
        confirm that you have the right to use and publish Your Content and that it does not
        violate anyone else's rights or any law.
      </p>

      <h2>4. Acceptable use</h2>
      <p>You agree not to:</p>
      <ul>
        <li>Publish content that is illegal, hateful, harassing, defamatory or sexually explicit.</li>
        <li>Impersonate another person or publish someone else's personal data without consent.</li>
        <li>Upload malware or attempt to disrupt, scrape, probe or gain unauthorized access to the Service.</li>
        <li>Use the Service for spam, phishing or fraud.</li>
        <li>Resell or misuse the Service in a way that breaches these Terms.</li>
      </ul>
      <p>
        We may remove content or suspend accounts that break these rules, with or without notice.
      </p>

      <h2>5. Published portfolios</h2>
      <p>
        Published portfolios are public. You are solely responsible for what you publish. You can
        unpublish or delete your portfolio at any time from your account.
      </p>

      <h2>6. Our intellectual property</h2>
      <p>
        The Service, including its design, templates, code and branding, belongs to us or our
        licensors and is protected by law. You may use the templates to build your own portfolio,
        but you may not copy, redistribute or resell them.
      </p>

      <h2>7. Third-party services</h2>
      <p>
        The Service relies on third parties such as Supabase, Google and GitHub. Your use of those
        features may also be subject to their terms and policies, and we are not responsible for
        their services.
      </p>

      <h2>8. Availability and changes</h2>
      <p>
        We try to keep the Service available but do not guarantee uninterrupted or error-free
        operation. We may modify, suspend or discontinue the Service or any feature at any time.
      </p>

      <h2>9. Termination</h2>
      <p>
        You may stop using the Service and delete your account at any time by contacting us. We may
        suspend or terminate your access if you breach these Terms or if required by law.
      </p>

      <h2>10. Disclaimer</h2>
      <p>
        The Service is provided "as is" and "as available" without warranties of any kind, whether
        express or implied, including fitness for a particular purpose and non-infringement. We do
        not guarantee that the Service will meet your needs, that resume parsing will be accurate,
        or that your portfolio will lead to any job or opportunity.
      </p>

      <h2>11. Limitation of liability</h2>
      <p>
        To the maximum extent permitted by law, we are not liable for any indirect, incidental,
        special or consequential damages, or for loss of data, profits or opportunities, arising
        from your use of the Service. Our total liability for any claim is limited to the amount
        you paid us for the Service in the 12 months before the claim (or zero if the Service is
        free).
      </p>

      <h2>12. Governing law</h2>
      <p>
        These Terms are governed by the laws of India. Any disputes will be subject to the
        exclusive jurisdiction of the courts in {OPERATOR_LOCATION}.
      </p>

      <h2>13. Changes to these Terms</h2>
      <p>
        We may update these Terms from time to time. The "Last updated" date at the top shows the
        latest version. Continued use of the Service after changes means you accept them.
      </p>

      <h2>14. Contact us</h2>
      <p>
        Questions about these Terms? Email us at{' '}
        <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
      </p>
    </LegalLayout>
  )
}