import { createBrowserRouter } from "react-router"
import App from "./pages/App"
import LayoutAuth from "./components/LayoutAuth"
import Login from "./pages/Login"
import Register from "./pages/Register"
import Dashboard from "./pages/Dashboard"
import ProjectBoard from "./pages/ProjectBoard"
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
        Component: LayoutAuth,
        children: [{
            path: "/login",
            Component: Login
        },
        {
            path: "/register",
            Component: Register
        }
    ]
    }
])

export default routes
