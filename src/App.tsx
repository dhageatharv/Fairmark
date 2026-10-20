import './styles/globals.css';
import { AppRoutes } from './routes';

/**
 * Root application component.
 * Router is expected to be provided by the entry point (main.tsx)
 * or test harness, keeping App testable without BrowserRouter.
 */
export default function App() {
  return <AppRoutes />;
}
