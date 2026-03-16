import  Home from "./pages/Home"
import { Route, Routes, useLocation } from "react-router-dom"
import Pricing from "./pages/Pricing"
import MyProjects from "./pages/MyProjects"
import Preview from "./pages/Preview"
import Project from "./pages/Project"
import Community from "./pages/Community"
import View from "./pages/View"
import Navbar from "./components/Navbar"
import {Toaster} from 'sonner'
import AuthPage from "./pages/auth/AuthPages"
import Setting from "./pages/Setting"


function App() {
  const { pathname } = useLocation();
  const hideNavbar = (pathname.startsWith('/projects') && pathname !== '/projects')
                  || pathname.startsWith('/view/')
                  || pathname.startsWith('/preview/');

  return (
    <div>
      <Toaster/>
      {!hideNavbar && <Navbar/>}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/projects" element={<MyProjects />} />
        <Route path="/preview/:projectId" element={<Preview />} />
        <Route path="/preview/:projectId/:versionId" element={<Preview />} />
        <Route path="/projects/:projectId" element={<Project />} />
        <Route path="/view/:projectId" element={<View />} />
        <Route path="/community" element={<Community />} />
        <Route path="/auth/:pathname" element={<AuthPage />} />
        <Route path="/account/settings" element={<Setting/>} />
      </Routes>
    </div>
  )
}

export default App
