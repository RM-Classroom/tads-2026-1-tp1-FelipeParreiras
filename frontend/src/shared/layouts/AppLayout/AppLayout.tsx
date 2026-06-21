import { Building2, Car, HandCoins, ReceiptText, Users } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { BrandLogo } from '../../../assets'
import type { NavigationItem } from '../../models'

const navigationItems: NavigationItem[] = [
  { href: '/clientes', label: 'Clientes', icon: Users },
  { href: '/veiculos', label: 'Veiculos', icon: Car },
  { href: '/fabricantes', label: 'Fabricantes', icon: Building2 },
  { href: '/alugueis', label: 'Alugueis', icon: ReceiptText },
  { href: '/vendas', label: 'Vendas', icon: HandCoins },
]

export function AppLayout() {
  return (
    <div className="app-shell">
      <div className="workspace">
        <header className="topbar">
          <NavLink aria-label="Ir para a pagina inicial" className="topbar__brand" to="/">
            <BrandLogo size="sm" variant="compact" />
          </NavLink>
          <nav className="topbar__nav" aria-label="Navegacao principal">
            {navigationItems.map((item) => (
              <NavLink key={item.href} to={item.href}>
                {item.label}
              </NavLink>
            ))}
          </nav>
        </header>
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
