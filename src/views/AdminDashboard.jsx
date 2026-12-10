import { useState } from 'react'
import UsuariosManager from '../components/usuarios/UsuariosManager.jsx'
import CategoriasManager from '../components/categorias/CategoriasManager.jsx'
import { CalendarIcon, CategoryIcon, PeopleIcon } from '../components/icons.jsx'
import DashboardLayout from '../components/dashboard/DashboardLayout.jsx'
import ResourceCard from '../components/dashboard/ResourceCard.jsx'

const notes = [
  { icon: <PeopleIcon />, title: 'Usuarios', detail: 'Accesos y perfiles de la agenda.' },
  { icon: <CategoryIcon />, title: 'Categorías', detail: 'Organización de temas culturales.' },
  { icon: <CalendarIcon />, title: 'Administración', detail: 'Un espacio para coordinar la comunidad.' },
]

export default function AdminDashboard({ session, onLogout, isLoggingOut, error, onSessionExpired }) {
  const [section, setSection] = useState('resumen')
  const isCategorias = section === 'categorias'
  const isUsuarios = section === 'usuarios'
  const titles = {
    categorias: ['Categorías culturales', 'Gestionando categorías'],
    usuarios: ['Usuarios de la agenda', 'Gestionando usuarios'],
  }
  const [workspaceTitle, workspaceStatus] = titles[section] ?? ['Gestión de la agenda', 'Panel listo']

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
      workspace={{
        title: workspaceTitle,
        status: workspaceStatus,
      }}
      spotlight={{
        kicker: 'CULTURA BIEN ORGANIZADA',
        title: 'Una agenda clara hace comunidad.',
        description: 'Un espacio pensado para mantener la información cultural al alcance de todos.',
        badgeTitle: 'Panel de administrador',
        badgeDetail: 'Usuarios y categorías',
      }}
      notes={notes}
    >
      {isUsuarios ? (
        <UsuariosManager
          currentUserId={session.user?.id}
          onBack={() => setSection('resumen')}
          onUnauthorized={onSessionExpired}
          token={session.accessToken}
        />
      ) : isCategorias ? (
        <CategoriasManager
          onBack={() => setSection('resumen')}
          onUnauthorized={onSessionExpired}
          token={session.accessToken}
        />
      ) : (
        <div className="agenda-resource-list">
          <ResourceCard
            icon={<PeopleIcon />}
            label="USUARIOS"
            title="Gestión de usuarios"
            description="Administra las cuentas y los accesos de quienes colaboran en la agenda."
            tone="blue"
            status="Disponible"
            action={(
              <button
                className="button button--primary resource-action"
                onClick={() => setSection('usuarios')}
                type="button"
              >
                Administrar
              </button>
            )}
          />
          <ResourceCard
            icon={<CategoryIcon />}
            label="CATEGORÍAS"
            title="Categorías culturales"
            description="Organiza los temas que ayudan a descubrir los eventos culturales."
            tone="mint"
            status="Disponible"
            action={(
              <button
                className="button button--primary resource-action"
                onClick={() => setSection('categorias')}
                type="button"
              >
                Administrar
              </button>
            )}
          />
        </div>
      )}
    </DashboardLayout>
  )
}
