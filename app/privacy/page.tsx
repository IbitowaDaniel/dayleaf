import Link from "next/link";

export const metadata = { title: "Privacy Policy | Dayleaf" };

function Part({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="ink mt-5 scroll-mt-4 space-y-2 bg-card p-4 text-lg">
      <h2 className="text-2xl font-bold text-accent">{title}</h2>
      {children}
    </section>
  );
}

export default function Privacy() {
  return (
    <>
      <Link href="/" className="flex h-11 items-center self-start text-xl">‹ Back to Dayleaf</Link>
      <h1 className="text-4xl">Privacy Policy</h1>
      <p className="text-muted">Last updated 1 January 2027</p>

      <Part title="The short version">
        <p>Your entries and wins are encrypted on your device before they are saved. We care about your privacy. We don’t sell your data or show ads.</p>
      </Part>
      <Part title="What is encrypted">
        <p>The words in your journal entries and wins. Our database holds them as scrambled text that we can’t read without your passphrase, which is never sent to us.</p>
      </Part>
      <Part title="What is not encrypted">
        <p>Your Google name, email and profile photo link, the dates of your entries and wins, when they were updated, their rough length, which wins are pinned, and whether you’ve finished the guide.</p>
      </Part>
      <Part id="passphrase" title="Why we can’t recover your passphrase">
        <p>Your passphrase unlocks the key to your writing. We don’t keep a copy of it, so we have nothing to send you or reset.</p>
        <p>If we could recover it, we could also open your journal. So if you forget it, your writing is gone for good. Keep it somewhere safe.</p>
      </Part>
      <Part title="What is kept on your device">
        <p>Cookies keep you signed in, and your theme choice is saved. If you tick “Remember on this device”, an unlocking key is stored in your browser, so anyone using your unlocked phone could open your journal. Signing out removes it.</p>
      </Part>
      <Part title="Services we use">
        <p>Google for sign-in, Supabase for the database and Vercel for hosting. They handle data needed to run the app, such as your account details and connection information.</p>
      </Part>
      <Part title="Limits of protection">
        <p>A short or common passphrase is easier to guess, so choose a long, unusual one. Encryption also relies on the app’s code being safe, which we work to protect.</p>
      </Part>
      <Part title="Deleting your data">
        <p>Use “Delete account” under Profile to remove your account, entries and wins. Copies in service backups or logs may remain for a limited time.</p>
      </Part>
      <Part title="Contact">
        <p><a href="https://wa.me/2347081327399" className="underline">Message Daniel Ibitowa on WhatsApp</a></p>
      </Part>
    </>
  );
}