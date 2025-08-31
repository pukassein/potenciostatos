import React from 'react';
import type { ScheduleEvent } from '../types';

interface EventBadgeProps {
  event: ScheduleEvent;
  onClick: () => void;
}

const formatTime = (date: Date): string => {
  return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', hour12: false });
};

export const EventCard: React.FC<EventBadgeProps> = ({ event, onClick }) => {
  return (
    <button
      onClick={onClick}
      className="w-full text-left p-1.5 rounded-md bg-indigo-100 text-indigo-800 hover:bg-indigo-200 text-xs transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      aria-label={`Editar agendamento de ${event.userName} das ${formatTime(event.start)} às ${formatTime(event.end)}`}
    >
      <p className="font-semibold truncate">{event.userName}</p>
      <p>{formatTime(event.start)} - {formatTime(event.end)}</p>
    </button>
  );
};