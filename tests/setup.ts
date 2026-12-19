import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

// Ensure unit tests run in an isolated demo-mode environment by default
vi.stubEnv('VITE_DEMO_MODE', 'true');
