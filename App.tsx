
import React, { useState, useEffect } from 'react';
import { PotentiostatScheduler as CalendarView } from './components/PotentiostatScheduler';
import type { ScheduleEvent, Potentiostat } from './types';

// --- Supabase Client Setup ---
// In a real-world application, these should be in environment variables
const SUPABASE_URL = 'https://lpyswsovorgutlqfphgz.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxweXN3c292b3JndXRscWZwaGd6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY1MTU4MzIsImV4cCI6MjA3MjA5MTgzMn0.msGHBGnF0peQN2610zJWZYNoZBKBE-C9kKtwoullINk';
// @ts-ignore
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);


const potentiostats: Potentiostat[] = [
  { id: 'potentiostat1', name: 'Potenciostato 1', imageUrl: '/potenciostat 1.jpeg' },
  { id: 'potentiostat2', name: 'Potenciostato 2', imageUrl: '/potenciostat 2.jpg' },
  { id: 'potentiostat3', name: 'Potenciostato 3', imageUrl: '/potenciostat 3.jpg' },
];

// --- Header Component ---
const Header = () => (
    <header className="bg-slate-800 text-white p-3 shadow-lg w-full sticky top-0 z-10">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <span className="text-sm font-light text-slate-300">Laboratório de Síntese e Caracterização de Materiais - SiCaMat</span>
        <span className="font-bold text-lg">UNILA</span>
      </div>
    </header>
  );

// --- Background Icons ---
const BackgroundIcons = () => (
    <>
      <svg xmlns="http://www.w3.org/2000/svg" className="absolute top-1/4 left-10 w-32 h-32 text-indigo-200 opacity-30 transform -rotate-12 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></svg>
      <svg xmlns="http://www.w3.org/2000/svg" className="absolute bottom-1/4 right-10 w-32 h-32 text-blue-200 opacity-30 transform rotate-12 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><path d="M9 3h6v6l-4 9h8v4H5v-4h8l-4-9V3z"></path></svg>
    </>
  );


// --- Equipment Selection Screen ---

interface EquipmentCardProps {
  potentiostat: Potentiostat;
  onSelect: (id: string) => void;
}

const EquipmentCard: React.FC<EquipmentCardProps> = ({ potentiostat, onSelect }) => (
  <div
    role="button"
    tabIndex={0}
    className="bg-white/70 backdrop-blur-sm rounded-xl shadow-lg overflow-hidden cursor-pointer transform hover:scale-105 transition-transform duration-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 border border-slate-200 group"
    onClick={() => onSelect(potentiostat.id)}
    onKeyDown={(e) => e.key === 'Enter' && onSelect(potentiostat.id)}
  >
    <div className="w-full h-48 bg-white flex items-center justify-center">
      <img src={potentiostat.imageUrl} alt={potentiostat.name} className="w-full h-full object-contain" />
    </div>
    <div className="p-4 text-center">
      <h3 className="text-xl font-bold text-slate-700 group-hover:text-indigo-600 transition-colors">{potentiostat.name}</h3>
    </div>
  </div>
);

const EquipmentSelection: React.FC<{ potentiostats: Potentiostat[], onSelect: (id: string) => void }> = ({ potentiostats, onSelect }) => (
  <div className="relative min-h-[calc(100vh-100px)] flex flex-col items-center justify-center p-4 text-center overflow-hidden">
    <BackgroundIcons />
    <header className="mb-8">
      <h1 className="text-4xl md:text-5xl font-bold text-slate-800">Agendamento de Potenciostatos</h1>
      <p className="text-lg md:text-xl text-slate-600 mt-4">Selecione um equipamento para ver o calendário de agendamentos.</p>
    </header>

    <div className="mb-8 p-4 bg-indigo-50/50 rounded-lg border border-indigo-200 max-w-3xl text-slate-700 text-sm text-left sm:text-center">
        <p className="mb-2"><strong>Instruções:</strong> Selecione um equipamento, clique no dia desejado e preencha os dados para agendar.</p>
        <p className="font-semibold text-amber-800"><strong>Aviso:</strong> Caso não possa comparecer, por favor, cancele seu agendamento para liberar o horário. Agradecemos a colaboração!</p>
    </div>

    <main className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl">
      {potentiostats.map(p => <EquipmentCard key={p.id} potentiostat={p} onSelect={onSelect} />)}
    </main>
  </div>
);


// --- Main App Component ---

const App: React.FC = () => {
  const [schedules, setSchedules] = useState<Record<string, ScheduleEvent[]>>({});
  const [selectedPotentiostatId, setSelectedPotentiostatId] = useState<string | null>(null);

  const fetchSchedules = async () => {
    const { data, error } = await supabaseClient.from('schedules').select('*');
    if (error) {
      console.error('Error fetching schedules:', error);
      return;
    }
    
    // Group events by potentiostat_id
    const groupedSchedules = data.reduce((acc, event) => {
      const { potentiostat_id, user_name, start_time, end_time, id } = event;
      const clientEvent: ScheduleEvent = {
          id,
          userName: user_name,
          start: new Date(start_time),
          end: new Date(end_time),
      };
      if (!acc[potentiostat_id]) {
        acc[potentiostat_id] = [];
      }
      acc[potentiostat_id].push(clientEvent);
      return acc;
    }, {} as Record<string, ScheduleEvent[]>);

    setSchedules(groupedSchedules);
  };

  useEffect(() => {
    fetchSchedules(); // Fetch initial data

    const channel = supabaseClient.channel('schedules-channel')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'schedules' }, (payload) => {
          console.log('Change received!', payload);
          fetchSchedules(); // Re-fetch data on any change
      })
      .subscribe();

    return () => {
      supabaseClient.removeChannel(channel);
    };
  }, []);

  const handleSaveEvent = async (potentiostatId: string, event: Omit<ScheduleEvent, 'id'> & { id?: string }) => {
    const { userName, start, end, id } = event;
    const eventForDb = {
        potentiostat_id: potentiostatId,
        user_name: userName,
        start_time: start.toISOString(),
        end_time: end.toISOString(),
    };

    if (id) {
        // Update existing event
        const { error } = await supabaseClient.from('schedules').update(eventForDb).eq('id', id);
        if (error) console.error("Error updating event:", error);
    } else {
        // Create new event
        const { error } = await supabaseClient.from('schedules').insert(eventForDb);
        if (error) console.error("Error creating event:", error);
    }
    // State will be updated by the real-time subscription
  };

  const handleRemoveEvent = async (potentiostatId: string, eventId: string) => {
    const { error } = await supabaseClient.from('schedules').delete().eq('id', eventId);
    if (error) console.error("Error removing event:", error);
    // State will be updated by the real-time subscription
  };
  
  const handleClearDay = async (potentiostatId: string, date: Date) => {
    if (!window.confirm(`Tem certeza que deseja remover TODOS os agendamentos do dia ${date.toLocaleDateString('pt-BR')}?`)) {
        return;
    }

    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const { error } = await supabaseClient.from('schedules')
      .delete()
      .eq('potentiostat_id', potentiostatId)
      .gte('start_time', startOfDay.toISOString())
      .lte('start_time', endOfDay.toISOString());
    
    if (error) console.error("Error clearing day:", error);
    // State will be updated by the real-time subscription
  };

  const selectedPotentiostat = potentiostats.find(p => p.id === selectedPotentiostatId);

  return (
    <div className="min-h-screen font-sans flex flex-col">
      <Header />
      <main className="flex-grow">
        {!selectedPotentiostat ? (
          <EquipmentSelection potentiostats={potentiostats} onSelect={setSelectedPotentiostatId} />
        ) : (
          <CalendarView
            potentiostat={selectedPotentiostat}
            events={schedules[selectedPotentiostat.id] || []}
            onSaveEvent={handleSaveEvent}
            onRemoveEvent={handleRemoveEvent}
            onClearDay={handleClearDay}
            onBack={() => setSelectedPotentiostatId(null)}
          />
        )}
      </main>
      <footer className="text-center p-4 text-xs text-slate-500">
        <p>Desenvolvido por Grimaf</p>
      </footer>
    </div>
  );
};

export default App;
