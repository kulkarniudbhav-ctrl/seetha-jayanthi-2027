import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { LanguageProvider } from './hooks/useLanguage';
import { AnimationProvider } from './components/animations/AnimationProvider';
import { FallingPetals } from './components/animations/FallingPetals';
import { Navbar } from './components/navigation/Navbar';
import { Footer } from './components/navigation/Footer';
import { HomePage } from './pages/HomePage';
import { CreateGreetingPage } from './pages/CreateGreetingPage';
import { GreetingPage } from './pages/GreetingPage';
import { AdminPage } from './pages/AdminPage';
import { NotFoundPage } from './pages/NotFoundPage';

export function AppRoutes() {
  return (
    <div className="min-h-dvh flex flex-col relative bg-[#FFF4DF] text-[#493326]">
      <FallingPetals />
      <Navbar />
      <div className="flex-1 relative z-20 flex flex-col">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/create" element={<CreateGreetingPage />} />
          <Route path="/g/:token" element={<GreetingPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AnimationProvider>
      <LanguageProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </LanguageProvider>
    </AnimationProvider>
  );
}
