import { useState } from 'react'
import { CalendarIcon, CategoryIcon, PeopleIcon } from '../components/icons.jsx'
import DashboardLayout from '../components/dashboard/DashboardLayout.jsx'
import ResourceCard from '../components/dashboard/ResourceCard.jsx'
import EventosManager from '../components/eventos/EventosManager.jsx'
import EventosCarousel from '../components/eventos/EventosCarousel.jsx'

const notes = [
  { icon: <CalendarIcon />, title: 'Tus eventos', detail: 'Las actividades que organices.' },
  { icon: <CategoryIcon />, title: 'Descubrimiento', detail: 'Temas para explorar en tu comunidad.' },
  { icon: <PeopleIcon />, title: 'Comunidad', detail: 'Cultura local en un mismo lugar.' },
]

export default function UserDashboard({ session, onLogout, isLoggingOut, error, onSessionExpired }) {
  const [section, setSection] = useState('resumen')
  const [eventosRevision, setEventosRevision] = useState(0)
  const isEventos = section === 'eventos'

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
      workspace={{
        title: isEventos ? 'Eventos culturales' : 'Tu agenda cultural',
        status: isEventos ? 'Gestionando eventos' : 'Agenda lista',
      }}
      spotlight={{
        kicker: 'CULTURA PARA COMPARTIR',
        title: 'Cada evento crea un encuentro.',
        description: 'Tu espacio reúne las actividades que conectan a las personas con su comunidad.',
        badgeTitle: 'Tu espacio cultural',
        badgeDetail: 'Eventos de tu comunidad',
      }}
      notes={notes}
      notesContent={(
        <EventosCarousel
          key={eventosRevision}
          onUnauthorized={onSessionExpired}
          token={session.accessToken}
        />
      )}
    >
      {isEventos ? (
        <EventosManager
          onBack={() => setSection('resumen')}
          onUnauthorized={onSessionExpired}
          onChanged={() => setEventosRevision((revision) => revision + 1)}
          token={session.accessToken}
        />
      ) : (
        <ResourceCard
          icon={<CalendarIcon />}
          label="AGENDA PERSONAL"
          title="Organiza tus eventos"
          description="Crea y administra actividades con fecha, ubicación, categorías e imagen."
          tone="mint"
          status="Disponible"
          action={(
            <button
              className="button button--primary resource-action"
              onClick={() => setSection('eventos')}
              type="button"
            >
              Administrar
            </button>
          )}
        />
      )}
    </DashboardLayout>
  )
}
