import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PageMeta } from "@/components/PageMeta";

export default function Privacy() {
  return (
    <div className="min-h-screen bg-background">
      <PageMeta
        title="Privacy Policy - In The Pocket"
        description="Privacy policy for In The Pocket. Learn how we collect, use, and protect your personal information when you use our website and services."
      />
      <Header />

      <div className="pt-16">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-4xl mx-auto prose prose-lg dark:prose-invert">
            <h1 className="font-display text-5xl md:text-7xl tracking-tight mb-8">
              Privacy Policy
            </h1>

            <p className="text-muted-foreground text-lg">
              Last updated: {new Date().toLocaleDateString()}
            </p>

            <h2>1. Information We Collect</h2>
            <p>
              We collect information you provide directly to us, such as when you create an account,
              subscribe to our newsletter, submit a contact form, or interact with our message board.
            </p>

            <h2>2. How We Use Your Information</h2>
            <p>We use the information we collect to:</p>
            <ul>
              <li>Provide, maintain, and improve our services</li>
              <li>Send you updates about new episodes and show information</li>
              <li>Respond to your comments and questions</li>
              <li>Prevent fraud and abuse</li>
            </ul>

            <h2>3. Information Sharing</h2>
            <p>
              We do not sell your personal information. We may share your information only as described
              in this policy or with your consent.
            </p>

            <h2>4. Discord OAuth</h2>
            <p>
              When you log in using Discord, we receive your Discord user ID, username, and avatar.
              This information is used solely for authentication and to display your profile on our
              message board.
            </p>

            <h2>5. Cookies and Tracking</h2>
            <p>
              We use cookies and similar technologies to provide functionality and improve your
              experience on our site. You can control cookies through your browser settings.
            </p>

            <h2>6. Data Security</h2>
            <p>
              We implement appropriate security measures to protect your personal information from
              unauthorized access, alteration, or destruction.
            </p>

            <h2>7. Your Rights</h2>
            <p>
              You have the right to access, update, or delete your personal information. Contact us at
              booking@inthepocketlive.com to exercise these rights.
            </p>

            <h2>8. Changes to This Policy</h2>
            <p>
              We may update this privacy policy from time to time. We will notify you of any changes by
              posting the new policy on this page.
            </p>

            <h2>9. Contact Us</h2>
            <p>
              If you have questions about this privacy policy, please contact us at
              booking@inthepocketlive.com.
            </p>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
// Auto-exports as default
