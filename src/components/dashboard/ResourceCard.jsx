export default function ResourceCard({ icon, label, title, description, tone, status, action }) {
  return (
    <article className="agenda-resource-card">
      <div className={`resource-art resource-art--${tone}`} aria-hidden="true">
        <span className="resource-art-orbit" />
        <div className="resource-art-panel">
          {icon}
          <i /><i /><i />
        </div>
        <span className="resource-art-spark">✦</span>
      </div>
      <div className="resource-copy">
        <span className="resource-label">{label}</span>
        <h3>{title}</h3>
        <p>{description}</p>
        <span className="resource-status"><i />{status}</span>
        <p></p>
        {action}
      </div>
      <span className="resource-details" aria-hidden="true">
        <i /><i /><i />
        <span><i /><i /></span>
      </span>
    </article>
  )
}
