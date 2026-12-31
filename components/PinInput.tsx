type Props = { value: string; label: string; onChange: (v: string) => void };

export default function PinInput({ value, label, onChange }: Props) {
  return (
    <input
      type="password"
      inputMode="numeric"
      autoComplete="off"
      maxLength={4}
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))}
      placeholder={label}
      aria-label={label}
      className="ink h-12 w-full bg-card text-center text-2xl"
    />
  );
}