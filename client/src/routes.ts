import { createBrowserRouter } from "react-router"
import App from "./pages/App"
import LayoutAuth from "./components/LayoutAuth"
import Login from "./pages/Login"
import Register from "./pages/Register"
import ForgotPassword from "./pages/ForgotPassword"
import ResetPassword from "./pages/ResetPassword"
import Dashboard from "./pages/Dashboard"
import ProjectBoard from "./pages/ProjectBoard"
import Invites from "./pages/Invites"
import Account from "./pages/Account"
import OAuthCallback from "./pages/OAuthCallback"
import { createElement } from "react"
import { Navigate } from "react-router"
import { useAuth } from "./context/AuthContext"

function ProtectedDashboard() {
    const { isLoggedIn } = useAuth()
    return isLoggedIn() ? createElement(Dashboard) : createElement(Navigate, { to: "/login", replace: true })
}

function ProtectedProjectBoard() {
    const { isLoggedIn } = useAuth()
    return isLoggedIn() ? createElement(ProjectBoard) : createElement(Navigate, { to: "/login", replace: true })
}

function ProtectedInvites() {
    const { isLoggedIn } = useAuth()
    return isLoggedIn() ? createElement(Invites) : createElement(Navigate, { to: "/login", replace: true })
}

function ProtectedAccount() {
    const { isLoggedIn } = useAuth()
    return isLoggedIn() ? createElement(Account) : createElement(Navigate, { to: "/login", replace: true })
}

const routes = createBrowserRouter([
    {
        path: "/",
        Component: App
    },
    {
        path: "/dashboard",
        Component: ProtectedDashboard
    },
    {
        path: "/projects/:projectId",
        Component: ProtectedProjectBoard
    },
    {
        path: "/invites",
        Component: ProtectedInvites
    },
    {
        path: "/account",
        Component: ProtectedAccount
    },
    {
        Component: LayoutAuth,
        children: [{
            path: "/oauth/callback",
            Component: OAuthCallback
        }, {
            path: "/login",
            Component: Login
        },
        {
            path: "/register",
            Component: Register
        },
        {
            path: "/forgot-password",
            Component: ForgotPassword
        },
        {
            path: "/reset-password",
            Component: ResetPassword
        }
    ]
    }
])

export default routes
