export default function Panel({ title, description, children, className = "" }) {
  return (
    <section className={"card p-5 " + className}>
      {title && <h3 className="font-semibold">{title}</h3>}
      {description && <p className="text-sm text-muted mt-1">{description}</p>}
      <div className={title ? "mt-4" : ""}>{children}</div>
    </section>
  );
}