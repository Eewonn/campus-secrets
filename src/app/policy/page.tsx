import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Community Guidelines & Privacy – Campus Secrets",
};

export default function PolicyPage() {
  return (
    <div className="min-h-dvh bg-zinc-50 dark:bg-zinc-950">
      <header className="sticky top-0 z-10 bg-white/80 dark:bg-zinc-900/80 backdrop-blur border-b border-zinc-100 dark:border-zinc-800">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link href="/" className="text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-bold text-sm text-zinc-800 dark:text-zinc-100">
            Community Guidelines & Privacy
          </h1>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-8 prose prose-sm dark:prose-invert">
        <h2>Community Guidelines</h2>
        <p>Campus Secrets is an anonymous space for authentic campus culture. To keep it safe and valuable for everyone:</p>
        <ul>
          <li><strong>Be anonymous, not harmful.</strong> Do not post personal information about others — names, IDs, contact details.</li>
          <li><strong>No harassment.</strong> Targeted abuse, threats, or bullying will be removed immediately.</li>
          <li><strong>No explicit content.</strong> Sexually explicit material or graphic violence is not allowed.</li>
          <li><strong>No spam.</strong> Repeated identical posts or promotional content will be removed.</li>
          <li><strong>Crisis content.</strong> If you are in crisis, please reach out — <strong>In Touch Philippines: 0917-800-HOPE (4673)</strong>.</li>
        </ul>
        <p>Posts that violate these guidelines will be hidden or removed. Repeated abuse may result in your session being blocked.</p>

        <h2>Privacy Policy</h2>
        <p>We collect the minimum data necessary to operate the platform:</p>
        <ul>
          <li><strong>Session tokens</strong> are stored as hashed values. We cannot identify you from a session token.</li>
          <li><strong>Device fingerprints</strong>, if collected, are stored as one-way hashes for abuse prevention only.</li>
          <li><strong>Post content</strong> is stored and may be reviewed by moderators.</li>
          <li><strong>We do not sell</strong> any user data to third parties.</li>
          <li><strong>We do not collect</strong> real names, email addresses, phone numbers, or location beyond what you choose to reveal in posts.</li>
        </ul>
        <p>Data is retained for moderation evidence purposes. You may request deletion of your posts by contacting us.</p>
      </div>
    </div>
  );
}
