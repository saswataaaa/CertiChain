
export default function FeatureCard({ icon: Icon, title, children }) {
  return (
    <article className="feature">
      <span className="feature-icon">
        <Icon size={20} aria-hidden="true" />
      </span>
      <h3>{title}</h3>
      <p>{children}</p>
    </article>
  );
}
