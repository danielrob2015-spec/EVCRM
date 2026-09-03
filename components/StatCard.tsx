import Link from "next/link";

export default function StatCard({
  label,
  value,
  href,
  tone = "default",
}: {
  label: string;
  value: number;
  href?: string;
  tone?: "default" | "danger" | "warn" | "ok";
}) {
  const toneClass =
    tone === "danger" ? "text-danger" : tone === "warn" ? "text-warn" : tone === "ok" ? "text-ok" : "text-navy";

  const content = (
    <div className="card p-4 flex flex-col gap-1 h-full">
      <span className="text-xs font-semibold text-muted-foreground">{label}</span>
      <span className={`text-3xl font-heading font-bold ${toneClass}`}>{value}</span>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block active:scale-[0.98] transition-transform">
        {content}
      </Link>
    );
  }
  return content;
}
