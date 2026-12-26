import React from "react";
import type { Metadata } from "next";
import "./PrivacyPolicy.css";

const APP_NAME = "SHINZO";
const EFFECTIVE_DATE = "December 26, 2026";
const WEBSITE_URL = "https://shinzo.in";
const CONTACT_EMAIL = "care@shinzo.in";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Learn how ${APP_NAME} collects, uses, discloses, and protects your personal information when you use our website and mobile application.`,
};

export default function PrivacyPolicyPage() {
  return (
    <div className="privacy-page">
      <main className="privacy-container">
        <header>
          <h1 className="privacy-title">Privacy Policy</h1>
          <p className="privacy-effective-date">
            Effective Date: {EFFECTIVE_DATE}
          </p>
        </header>

        <p className="privacy-intro">
          Welcome to <strong>{APP_NAME}</strong>. Your privacy is important to
          us. This Privacy Policy explains how we collect, use, disclose, and
          protect your personal information when you access or use our website
          and mobile application. By using our services, you agree to the
          practices described in this policy.
        </p>

        <hr className="privacy-divider" />

        <section className="privacy-section">
          <h2>1. Information We Collect</h2>
          <p>
            When you interact with {APP_NAME}, we may collect the following
            types of information:
          </p>
          <ul className="privacy-list">
            <li>Name</li>
            <li>Mobile Number</li>
            <li>Email Address (if provided)</li>
            <li>Delivery Address</li>
            <li>Current Location (only with your permission)</li>
            <li>Order History</li>
            <li>
              Payment Information (processed securely by trusted payment
              providers)
            </li>
            <li>
              Device Information (browser type, operating system, IP address)
            </li>
          </ul>
        </section>

        <hr className="privacy-divider" />

        <section className="privacy-section">
          <h2>2. How We Use Your Information</h2>
          <p>We use the information we collect to:</p>
          <ul className="privacy-list">
            <li>Process, schedule, and deliver your orders and services</li>
            <li>Provide responsive customer support</li>
            <li>Improve our products, services, and user experience</li>
            <li>Show nearby stores or service availability based on location</li>
            <li>Send order confirmations and real-time status updates</li>
            <li>Prevent fraud, abuse, and unauthorized access</li>
            <li>Comply with applicable laws and regulations</li>
          </ul>
        </section>

        <hr className="privacy-divider" />

        <section className="privacy-section">
          <h2>3. Location Information</h2>
          <p>
            With your permission, {APP_NAME} may access your device&apos;s
            location to help set your delivery address accurately, calculate
            applicable charges, and display nearby stores or service areas.
            Location access is completely optional and can be enabled or
            disabled at any time through your device or browser settings.
          </p>
        </section>

        <hr className="privacy-divider" />

        <section className="privacy-section">
          <h2>4. Payments</h2>
          <p>
            All online payments are processed securely by trusted third-party
            payment gateway providers. {APP_NAME} does not store your credit or
            debit card details, UPI PIN, or banking credentials on our servers.
          </p>
        </section>

        <hr className="privacy-divider" />

        <section className="privacy-section">
          <h2>5. Third-Party Services</h2>
          <p>
            To deliver a reliable experience, we may work with third-party
            services, including:
          </p>
          <ul className="privacy-list">
            <li>Google Maps</li>
            <li>Google Play Services</li>
            <li>Payment Gateway Providers</li>
            <li>Cloud Hosting Services</li>
            <li>Analytics Services (if enabled)</li>
          </ul>
          <p>
            These third-party providers operate independently and have their own
            privacy policies governing how they collect and use your
            information. We encourage you to review their respective policies.
          </p>
        </section>

        <hr className="privacy-divider" />

        <section className="privacy-section">
          <h2>6. Cookies and Similar Technologies</h2>
          <p>
            We use cookies and similar technologies to improve your browsing
            experience, remember your preferences, keep sessions secure, and
            analyze website traffic so we can continually optimize our platform.
            You can manage or disable cookies through your browser settings,
            though some features may not function properly without them.
          </p>
        </section>

        <hr className="privacy-divider" />

        <section className="privacy-section">
          <h2>7. Data Security</h2>
          <p>
            We implement reasonable administrative, technical, and physical
            safeguards designed to protect your personal information from
            unauthorized access, loss, misuse, or alteration. However, no method
            of internet transmission or electronic storage is completely secure,
            and we cannot guarantee absolute security.
          </p>
        </section>

        <hr className="privacy-divider" />

        <section className="privacy-section">
          <h2>8. Sharing of Information</h2>
          <p>
            We do not sell or rent your personal information to third parties.
            Your information is shared only when necessary with trusted delivery
            and service partners, secure payment providers, or when required by
            law, court order, or government authorities.
          </p>
        </section>

        <hr className="privacy-divider" />

        <section className="privacy-section">
          <h2>9. Data Retention</h2>
          <p>
            We retain your personal information only for as long as necessary to
            provide our services, fulfill legal obligations, resolve disputes,
            and enforce our policies. Once information is no longer needed, we
            securely delete or anonymize it where practicable.
          </p>
        </section>

        <hr className="privacy-divider" />

        <section className="privacy-section">
          <h2>10. Your Rights</h2>
          <p>
            Depending on applicable laws, you have the right to:
          </p>
          <ul className="privacy-list">
            <li>Access the personal information we hold about you</li>
            <li>Request correction of inaccurate or incomplete information</li>
            <li>Request deletion of your account where applicable</li>
            <li>Withdraw location permission at any time via device settings</li>
          </ul>
        </section>

        <hr className="privacy-divider" />

        <section className="privacy-section">
          <h2>11. Children&apos;s Privacy</h2>
          <p>
            {APP_NAME} is not intended for children under the age of 13. We do
            not knowingly collect personal information from children under 13. If
            you believe a child has provided us with personal information,
            please contact us so we can promptly remove it.
          </p>
        </section>

        <hr className="privacy-divider" />

        <section className="privacy-section">
          <h2>12. Changes to This Privacy Policy</h2>
          <p>
            We may update this Privacy Policy from time to time to reflect
            changes in our practices, services, or legal requirements. Any
            updates will be posted on this page along with the revised effective
            date.
          </p>
        </section>

        <hr className="privacy-divider" />

        <section className="privacy-section privacy-contact-details">
          <h2>13. Contact Us</h2>
          <p>
            If you have any questions, concerns, or requests regarding this
            Privacy Policy, please contact us:
          </p>
          <p>
            <strong>{APP_NAME}</strong>
          </p>
          <p>
            Website:{" "}
            <a
              href={WEBSITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="privacy-link"
            >
              {WEBSITE_URL}
            </a>
          </p>
          <p>
            Email:{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="privacy-link">
              {CONTACT_EMAIL}
            </a>
          </p>
        </section>

        <footer className="privacy-footer">
          <p>
            By using {APP_NAME}, you acknowledge that you have read and
            understood this Privacy Policy and agree to the collection and use
            of your information as described above.
          </p>
        </footer>
      </main>
    </div>
  );
}
