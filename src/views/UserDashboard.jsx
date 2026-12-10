import { CalendarIcon, CategoryIcon, PeopleIcon } from '../components/icons.jsx'
import DashboardLayout from '../components/dashboard/DashboardLayout.jsx'
import ResourceCard from '../components/dashboard/ResourceCard.jsx'

const notes = [
  { icon: <CalendarIcon />, title: 'Tus eventos', detail: 'Las actividades que organices.' },
  { icon: <CategoryIcon />, title: 'Descubrimiento', detail: 'Temas para explorar en tu comunidad.' },
  { icon: <PeopleIcon />, title: 'Comunidad', detail: 'Cultura local en un mismo lugar.' },
]

export default function UserDashboard({ session, onLogout, isLoggingOut, error }) {
  return (
    <DashboardLayout
      role="user"
      roleLabel="Usuario"
      workspaceNavLabel="Mi agenda"
      user={session.user}
      onLogout={onLogout}
      isLoggingOut={isLoggingOut}
      error={error}
      hero={{
        eyebrow: 'AGENDA DE TU COMUNIDAD',
        title: 'La cultura de tu ciudad, más cerca.',
        description: 'Prepara y descubre las actividades culturales que hacen comunidad.',
      }}
      workspace={{ title: 'Tu agenda cultural', status: 'Agenda lista' }}
      spotlight={{
        kicker: 'CULTURA PARA COMPARTIR',
        title: 'Cada evento crea un encuentro.',
        description: 'Tu espacio reúne las actividades que conectan a las personas con su comunidad.',
        badgeTitle: 'Tu espacio cultural',
        badgeDetail: 'Eventos de tu comunidad',
      }}
      notes={notes}
    >
      <ResourceCard
        icon={<CalendarIcon />}
        label="AGENDA PERSONAL"
        title="Todavía no hay eventos"
        description="Cuando organices actividades culturales, aparecerán aquí para que puedas consultarlas."
        tone="mint"
        status="Sin eventos"
      />
    </DashboardLayout>
  )
}
