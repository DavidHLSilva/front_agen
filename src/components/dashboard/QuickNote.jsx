export default function QuickNote({ icon, title, detail, featured }) {
  return (
    <article className={`agenda-note${featured ? ' agenda-note--featured' : ''}`}>
      <span className="agenda-note-icon" aria-hidden="true">{icon}</span>
      <span className="agenda-note-title">{title}</span>
      <span className="agenda-note-detail">{detail}</span>
      <span className="agenda-note-lines" aria-hidden="true"><i /><i /></span>
    </article>
  )
}
