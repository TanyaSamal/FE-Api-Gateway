import { createContext, useContext } from 'react';

export interface SocketContextValue {
  isConnected: boolean;
  lastEventMessage: string | null;
}

export const SocketContext = createContext<SocketContextValue>({
  isConnected: false,
  lastEventMessage: null,
});

export function useSocketStatus() {
  return useContext(SocketContext);
}
