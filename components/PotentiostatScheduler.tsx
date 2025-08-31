import React, { useState } from 'react';
import type { ScheduleEvent, Potentiostat } from '../types';
import { EventCard as EventBadge } from './EventCard';
import { AddEventModal as BookingModal } from './AddEventModal';

interface CalendarViewProps {
  potentiostat: Potentiostat;
  events: ScheduleEvent[];
  onSaveEvent: (potentiostatId: string, event: Omit<ScheduleEvent, 'id'> & { id?: string }) => void;
  onRemoveEvent: (potentiostatId: string, eventId: string) => void;
  onClearDay: (potentiostatId: string, date: Date) => void;
  onBack: () => void;
}

const WEEK_DAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export const PotentiostatScheduler: React.FC<CalendarViewProps> = ({ potentiostat, events, onSaveEvent, onRemoveEvent, onClearDay, onBack }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [eventToEdit, setEventToEdit] = useState<ScheduleEvent | null>(null);

  const openAddModal = (date: Date) => {
    setSelectedDate(date);
    setEventToEdit(null);
    setIsModalOpen(true);
  };

  const openEditModal = (event: ScheduleEvent) => {
    setSelectedDate(event.start);
    setEventToEdit(event);
    setIsModalOpen(true);
  };
  
  const handleMonthChange = (offset: number) => {
    setCurrentDate(prev => {
        const newDate = new Date(prev);
        newDate.setMonth(newDate.getMonth() + offset);
        return newDate;
    });
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const today = new Date();

  const getCalendarDays = () => {
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];

    // Add blank days for the first week
    for (let i = 0; i < firstDayOfMonth; i++) {
        days.push(<div key={`blank-${i}`} className="border-r border-b border-gray-200"></div>);
    }
    // Add actual days of the month
    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const isToday = date.toDateString() === today.toDateString();
        const dailyEvents = events
            .filter(e => e.start.toDateString() === date.toDateString())
            .sort((a,b) => a.start.getTime() - b.start.getTime());

        days.push(
            <div key={day} className="relative border-r border-b border-gray-200 p-2 min-h-[120px] flex flex-col group transition-colors duration-200 hover:bg-slate-50">
                <div className={`flex justify-between items-center text-sm mb-2`}>
                    <span className={`font-semibold ${isToday ? 'bg-indigo-600 text-white rounded-full flex items-center justify-center h-6 w-6' : 'text-gray-700'}`}>{day}</span>
                     {dailyEvents.length > 0 && (
                        <button onClick={() => onClearDay(potentiostat.id, date)} className="hidden group-hover:block text-xs text-red-500 hover:text-red-700" aria-label={`Limpar agendamentos do dia ${day}`}>Limpar</button>
                    )}
                </div>
                <div className="flex-grow space-y-1 overflow-y-auto">
                    {dailyEvents.map(event => <EventBadge key={event.id} event={event} onClick={() => openEditModal(event)} />)}
                </div>
                <button onClick={() => openAddModal(date)} className="absolute bottom-1 right-1 hidden group-hover:flex items-center justify-center h-6 w-6 text-xs bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-full" aria-label={`Agendar para o dia ${day}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                </button>
            </div>
        );
    }
    return days;
  };
  
  const getMobileCalendarDays = () => {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];

    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const isToday = date.toDateString() === today.toDateString();
        const dailyEvents = events
            .filter(e => e.start.toDateString() === date.toDateString())
            .sort((a, b) => a.start.getTime() - b.start.getTime());

        days.push(
            <div key={`mobile-${day}`} className={`p-4 border-b border-gray-200 last:border-b-0 ${isToday ? 'bg-indigo-50/70' : ''}`}>
                <div className="flex justify-between items-center mb-3">
                    <h3 className="font-bold text-lg text-slate-800">
                        {date.toLocaleDateString('pt-BR', { day: 'numeric' })}
                        <span className="text-sm font-medium text-slate-500 ml-2 capitalize">{date.toLocaleDateString('pt-BR', { weekday: 'long' })}</span>
                    </h3>
                    <button 
                        onClick={() => openAddModal(date)} 
                        className="flex items-center justify-center h-8 w-8 text-indigo-600 bg-indigo-100 hover:bg-indigo-200 font-semibold rounded-full transition-colors" 
                        aria-label={`Agendar para o dia ${day}`}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                    </button>
                </div>
                {dailyEvents.length > 0 ? (
                    <div className="space-y-2">
                        {dailyEvents.map(event => <EventBadge key={event.id} event={event} onClick={() => openEditModal(event)} />)}
                    </div>
                ) : (
                    <p className="text-sm text-gray-500 italic">Nenhum agendamento para este dia.</p>
                )}
            </div>
        );
    }
    return days;
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      <header className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
            <button onClick={onBack} className="text-indigo-600 hover:underline mb-2">&larr; Voltar para seleção</button>
            <h1 className="text-3xl font-bold text-slate-800">{potentiostat.name}</h1>
        </div>
        <div className="flex items-center space-x-4 mt-4 sm:mt-0">
            <button onClick={() => handleMonthChange(-1)} className="p-2 rounded-full hover:bg-gray-200" aria-label="Mês anterior">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>
            <h2 className="text-2xl font-semibold text-slate-700 w-48 text-center capitalize">
                {currentDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
            </h2>
            <button onClick={() => handleMonthChange(1)} className="p-2 rounded-full hover:bg-gray-200" aria-label="Próximo mês">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </button>
        </div>
      </header>

      <main className="bg-white/80 backdrop-blur-sm rounded-lg shadow-lg border border-slate-200 overflow-hidden">
        {/* Desktop View: Weekday headers */}
        <div className="hidden md:grid grid-cols-7 border-b border-t border-gray-200">
            {WEEK_DAYS.map(day => (
                <div key={day} className="text-center font-bold text-sm text-gray-600 py-3 border-r last:border-r-0">{day}</div>
            ))}
        </div>
        
        {/* Desktop View: Calendar Grid */}
        <div className="hidden md:grid grid-cols-7">
            {getCalendarDays()}
        </div>

        {/* Mobile View: Agenda List */}
        <div className="md:hidden">
            {getMobileCalendarDays()}
        </div>
      </main>

      <BookingModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={(event) => onSaveEvent(potentiostat.id, event)}
        onRemove={(eventId) => onRemoveEvent(potentiostat.id, eventId)}
        potentiostatName={potentiostat.name}
        selectedDate={selectedDate}
        eventToEdit={eventToEdit}
        existingEvents={events}
      />
    </div>
  );
};
