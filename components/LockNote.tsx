export default function LockNote() {
  return (
    <p className="mt-6 text-center text-base text-muted">
      🔒 Your entries and wins are encrypted. Dayleaf doesn’t receive your passphrase and we take your privacy seriously.{" "}
      <a href="/privacy" target="_blank" className="text-ink underline">Privacy Policy</a>
    </p>
  );
}