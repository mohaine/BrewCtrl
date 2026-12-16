import React from 'react'
import { Link, useLocation } from 'react-router-dom'

// "brew" is also what the bare /brewctrl/ address shows.
export default function RouteLink({ route, className, children }) {
  const { pathname } = useLocation()
  const to = '/brewctrl/' + route
  const bare = pathname.replace(/\/+$/, '') === '/brewctrl'
  const current = pathname === to || (route === 'brew' && bare)
  return (
    <Link to={to} className={className} aria-current={current ? 'page' : undefined}>
      {children}
    </Link>
  )
}
