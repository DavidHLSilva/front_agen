import { CalendarIcon, CategoryIcon, PeopleIcon } from '../components/icons.jsx'
import DashboardLayout from '../components/dashboard/DashboardLayout.jsx'
import ResourceCard from '../components/dashboard/ResourceCard.jsx'

const notes = [
  { icon: <PeopleIcon />, title: 'Usuarios', detail: 'Accesos y perfiles de la agenda.' },
  { icon: <CategoryIcon />, title: 'Categorías', detail: 'Organización de temas culturales.' },
  { icon: <CalendarIcon />, title: 'Administración', detail: 'Un espacio para coordinar la comunidad.' },
]

export default function AdminDashboard({ session, onLogout, isLoggingOut, error }) {
  return (
    <DashboardLayout
      role="admin"
      roleLabel="Administrador"
      workspaceNavLabel="Gestión"
      user={session.user}
      onLogout={onLogout}
      isLoggingOut={isLoggingOut}
      error={error}
      hero={{
        eyebrow: 'ESPACIO DE ADMINISTRACIÓN',
        title: 'La cultura empieza con una buena organización.',
        description: 'Gestiona los perfiles y las categorías que dan forma a la agenda cultural.',
      }}
      workspace={{ title: 'Gestión de la agenda', status: 'Panel listo' }}
      spotlight={{
        kicker: 'CULTURA BIEN ORGANIZADA',
        title: 'Una agenda clara hace comunidad.',
        description: 'Un espacio pensado para mantener la información cultural al alcance de todos.',
        badgeTitle: 'Panel de administrador',
        badgeDetail: 'Usuarios y categorías',
      }}
      notes={notes}
    >
      <div className="agenda-resource-list">
        <ResourceCard
          icon={<PeopleIcon />}
          label="USUARIOS"
          title="Gestión de usuarios"
          description="Administra las cuentas y los accesos de quienes colaboran en la agenda."
          tone="blue"
          status="Vista inicial"
        />
        <ResourceCard
          icon={<CategoryIcon />}
          label="CATEGORÍAS"
          title="Categorías culturales"
          description="Organiza los temas que ayudan a descubrir los eventos culturales."
          tone="mint"
          status="Vista inicial"
        />
      </div>
    </DashboardLayout>
  )
}
