import { FC } from 'react';
import { MateriasProvider } from './context/MateriasContext';
import { MapaMaterias } from './components/MapaMaterias';

export const App: FC = () => {
  return (
    <MateriasProvider>
      <main className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <MapaMaterias />
      </main>
    </MateriasProvider>
  );
};

export default App;
