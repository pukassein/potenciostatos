import React, { useState, useEffect } from 'react';
import type { ScheduleEvent } from '../types';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (event: Omit<ScheduleEvent, 'id'> & { id?: string }) => void;
  onRemove: (eventId: string) => void;
  potentiostatName: string;
  selectedDate: Date;
  eventToEdit?: ScheduleEvent | null;
  existingEvents: ScheduleEvent[];
}

const toTimeString = (date: Date) => date.toTimeString().slice(0, 5);
const toDateString = (date: Date) => date.toISOString().split('T')[0];

export const AddEventModal: React.FC<BookingModalProps> = ({ isOpen, onClose, onSave, onRemove, potentiostatName, selectedDate, eventToEdit, existingEvents }) => {
  const [userName, setUserName] = useState('');
  const [date, setDate] = useState(toDateString(selectedDate));
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      if (eventToEdit) {
        setUserName(eventToEdit.userName);
        setDate(toDateString(eventToEdit.start));
        setStartTime(toTimeString(eventToEdit.start));
        setEndTime(toTimeString(eventToEdit.end));
      } else {
        setUserName('');
        setDate(toDateString(selectedDate));
        setStartTime('');
        setEndTime('');
      }
    }
  }, [isOpen, eventToEdit, selectedDate]);

  const setPresetTime = (start: string, end: string) => {
      setStartTime(start);
      setEndTime(end);
  }

  const handleSave = () => {
    setError(null);
    if (!userName || !date || !startTime || !endTime) {
      setError('Todos os campos são obrigatórios.');
      return;
    }

    const startDateTime = new Date(`${date}T${startTime}`);
    const endDateTime = new Date(`${date}T${endTime}`);

    if (startDateTime.toString() === 'Invalid Date' || endDateTime.toString() === 'Invalid Date') {
      setError('Data ou hora inválida.');
      return;
    }

    if (startDateTime >= endDateTime) {
      setError('A hora de término deve ser posterior à hora de início.');
      return;
    }

    const hasConflict = existingEvents
        .filter(event => event.id !== eventToEdit?.id) // Exclude current event when editing
        .some(event => (startDateTime < event.end) && (endDateTime > event.start));

    if (hasConflict) {
      setError('Conflito de horário detectado. Por favor, escolha outro horário.');
      return;
    }

    onSave({ id: eventToEdit?.id, userName, start: startDateTime, end: endDateTime });
    onClose();
  };
  
  const handleRemove = () => {
    if (eventToEdit && window.confirm(`Tem certeza que deseja remover este agendamento?`)) {
      onRemove(eventToEdit.id);
      onClose();
    }
  }

  if (!isOpen) return null;

  const displayDate = new Date(date + "T00:00:00").toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4" role="dialog" aria-modal="true">
      <div className="bg-white rounded-lg shadow-2xl p-6 sm:p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">{eventToEdit ? 'Editar Agendamento' : 'Novo Agendamento'}</h2>
        <p className="text-sm text-gray-500 mb-6">Para {potentiostatName} em <span className="font-semibold">{displayDate}</span></p>

        {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-md mb-4" role="alert">{error}</div>}

        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
          <div className="space-y-4">
            <div>
              <label htmlFor="userName" className="block text-sm font-medium text-gray-700">Nome do Pesquisador</label>
              <input type="text" id="userName" value={userName} onChange={(e) => setUserName(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" required />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="startTime" className="block text-sm font-medium text-gray-700">Hora de Início</label>
                <input type="time" id="startTime" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" required />
              </div>
              <div>
                <label htmlFor="endTime" className="block text-sm font-medium text-gray-700">Hora de Fim</label>
                <input type="time" id="endTime" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" required />
              </div>
            </div>
             <div>
                <p className="block text-sm font-medium text-gray-700 mb-2">Horários predefinidos</p>
                <div className="flex space-x-2">
                    <button type="button" onClick={() => setPresetTime('09:00', '12:00')} className="text-xs px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-full">Manhã</button>
                    <button type="button" onClick={() => setPresetTime('13:00', '17:00')} className="text-xs px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-full">Tarde</button>
                    <button type="button" onClick={() => setPresetTime('18:00', '21:00')} className="text-xs px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-full">Noite</button>
                </div>
            </div>
          </div>
          <div className="mt-8 flex justify-between items-center">
            <div>
                {eventToEdit && (
                    <button type="button" onClick={handleRemove} className="px-4 py-2 bg-red-600 text-white font-semibold rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500">Remover</button>
                )}
            </div>
            <div className="flex space-x-3">
              <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400">Cancelar</button>
              <button type="submit" className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500">{eventToEdit ? 'Salvar Alterações' : 'Salvar Agendamento'}</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};