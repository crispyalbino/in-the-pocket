import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PageMeta } from "@/components/PageMeta";

export default function Terms() {
  return (
    <div className="min-h-screen bg-background">
      <PageMeta
        title="Terms of Service - In The Pocket"
        description="Terms of Service for In The Pocket. Review the terms and conditions for using our website, message board, and services."
      />
      <Header />

      <div className="pt-16">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-4xl mx-auto prose prose-lg dark:prose-invert">
            <h1 className="font-display text-5xl md:text-7xl tracking-tight mb-8">
              Terms of Service
            </h1>

            <p className="text-muted-foreground text-lg">
              Last updated: {new Date().toLocaleDateString()}
            </p>

            <h2>1. Acceptance of Terms</h2>
            <p>
              By accessing and using In The Pocket's website and services, you accept and agree to be
              bound by these Terms of Service.
            </p>

            <h2>2. Use of Services</h2>
            <p>You agree to use our services only for lawful purposes and in accordance with these terms.</p>
            <ul>
              <li>You must be at least 13 years old to use our services</li>
              <li>You are responsible for maintaining the security of your account</li>
              <li>You must not use our services for any illegal or unauthorized purpose</li>
            </ul>

            <h2>3. Message Board Conduct</h2>
            <p>When participating in our message board, you agree to:</p>
            <ul>
              <li>Be respectful and courteous to other members</li>
              <li>Not post spam, harassment, or offensive content</li>
              <li>Not impersonate others or provide false information</li>
              <li>Not share copyrighted material without permission</li>
            </ul>

            <h2>4. Content Ownership</h2>
            <p>
              All content on this website, including videos, text, graphics, and logos, is owned by In
              The Pocket or its licensors and is protected by copyright laws.
            </p>

            <h2>5. User-Generated Content</h2>
            <p>
              By posting content on our message board or other interactive features, you grant us a
              non-exclusive, royalty-free license to use, modify, and display that content.
            </p>

            <h2>6. Disclaimers</h2>
            <p>
              Our services are provided "as is" without warranties of any kind. We do not guarantee
              uninterrupted or error-free service.
            </p>

            <h2>7. Limitation of Liability</h2>
            <p>
              In no event shall In The Pocket be liable for any indirect, incidental, or consequential
              damages arising from your use of our services.
            </p>

            <h2>8. Termination</h2>
            <p>
              We reserve the right to terminate or suspend your account and access to our services at
              our discretion, without notice, for conduct that violates these terms.
            </p>

            <h2>9. Changes to Terms</h2>
            <p>
              We may modify these terms at any time. Continued use of our services after changes
              constitutes acceptance of the new terms.
            </p>

            <h2>10. Contact</h2>
            <p>
              For questions about these terms, please contact us at booking@inthepocketlive.com.
            </p>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
// Auto-exports as default
