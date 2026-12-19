import './styles/globals.css';
import { AuthProvider } from './features/auth/context/AuthContext';
import { ProjectProvider } from './features/projects/context/ProjectContext';
import { AppRoutes } from './routes';

export default function App() {
  return (
    <AuthProvider>
      <ProjectProvider>
        <AppRoutes />
      </ProjectProvider>
    </AuthProvider>
  );
}
