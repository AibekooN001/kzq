import React from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar, TopBar } from '@/components'
import { useAppStore } from '@/stores/appStore'
import { NotificationToast } from '@/components/Notifications'
import { 
  Home, 
  Package, 
  Download, 
  Users, 
  Settings, 
  Info,
  ChevronRight
} from 'lucide-react'

const MainLayout: React.FC = () => {
  const { sidebarCollapsed, setSidebarCollapsed, darkMode, setDarkMode } = useAppStore()

  const sidebarItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: <Home className="h-5 w-5" />,
      href: '/',
      active: location.pathname === '/',
    },
    {
      id: 'versions',
      label: 'Versions',
      icon: <Package className="h-5 w-5" />,
      href: '/versions',
      active: location.pathname.startsWith('/versions'),
    },
    {
      id: 'downloads',
      label: 'Downloads',
      icon: <Download className="h-5 w-5" />,
      href: '/downloads',
      active: location.pathname === '/downloads',
      badge: 2, // This would come from download store
    },
    {
      id: 'profiles',
      label: 'Profiles',
      icon: <Users className="h-5 w-5" />,
      href: '/profiles',
      active: location.pathname === '/profiles',
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: <Settings className="h-5 w-5" />,
      href: '/settings',
      active: location.pathname === '/settings',
    },
    {
      id: 'about',
      label: 'About',
      icon: <Info className="h-5 w-5" />,
      href: '/about',
      active: location.pathname === '/about',
    },
  ]

  return (
    <div className={`h-screen flex ${darkMode ? 'dark' : ''}`}>
      {/* Sidebar */}
      <Sidebar
        items={sidebarItems}
        collapsed={sidebarCollapsed}
        onCollapse={setSidebarCollapsed}
        logo={
          <div className={`flex items-center ${sidebarCollapsed ? 'justify-center' : 'space-x-2'}`}>
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <ChevronRight className="h-5 w-5 text-white" />
            </div>
            {!sidebarCollapsed && (
              <span className="text-lg font-bold text-secondary-900 dark:text-white">
                ORDA
              </span>
            )}
          </div>
        }
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <TopBar
          title="ORDA Launcher"
          showMenuButton={false}
          darkMode={darkMode}
          onDarkModeToggle={() => setDarkMode(!darkMode)}
          user={{
            name: 'Player',
            email: 'player@example.com',
          }}
        />

        {/* Page Content */}
        <main className="flex-1 overflow-auto bg-secondary-50 dark:bg-secondary-900">
          <Outlet />
        </main>
      </div>

      {/* Notifications */}
      <NotificationToast />
    </div>
  )
}

export default MainLayout