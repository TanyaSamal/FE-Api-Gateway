import { io, type Socket } from 'socket.io-client';
import { useAuthStore } from '@/entities/session/model/useAuthStore';

export function createTaskSocket(): Socket {
  const { userId } = useAuthStore.getState();

  return io('/', {
    path: '/socket.io',
    transports: ['websocket', 'polling'],
    autoConnect: true,
    auth: {
      userId: userId || 'user-1',
    },
  });
}
