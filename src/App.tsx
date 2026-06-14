import { Routes, Route, Navigate } from 'react-router'
import { GuestProvider } from '@/contexts/GuestContext'
import { InventoryProvider } from '@/contexts/InventoryContext'
import { AudioProvider } from '@/contexts/AudioContext'
import { ToastProvider } from '@/contexts/ToastContext'
import AudioController from '@/components/AudioController'
import Reception from '@/pages/Reception'
import Lobby from '@/pages/Lobby'
import Room from '@/pages/Room'
import { useGuest } from '@/contexts/GuestContext'

function AppRoutes() {
  const { guest } = useGuest();
  return (
    <InventoryProvider ownedRoomIds={guest?.ownedRoomIds || (guest?.roomId ? [guest.roomId] : [])}>
      <Routes>
        <Route path="/" element={<Navigate to="/reception" replace />} />
        <Route path="/reception" element={<Reception />} />
        <Route path="/lobby" element={<Lobby />} />
        <Route path="/room/:roomId" element={<Room />} />
      </Routes>
    </InventoryProvider>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <GuestProvider>
        <AudioProvider>
          <AppRoutes />
          <AudioController />
        </AudioProvider>
      </GuestProvider>
    </ToastProvider>
  );
}
