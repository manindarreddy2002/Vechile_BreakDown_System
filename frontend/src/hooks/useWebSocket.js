import { useEffect, useRef } from "react";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";

export const useWebSocket = (url, topic, onMessage) => {
  const clientRef = useRef(null);

  useEffect(() => {
    const client = new Client({
      webSocketFactory: () => new SockJS(url),
      onConnect: () => client.subscribe(topic, (msg) => onMessage(JSON.parse(msg.body))),
      reconnectDelay: 5000,
    });
    client.activate();
    clientRef.current = client;
    return () => client.deactivate();
  }, [url, topic]);

  const send = (destination, body) => {
    if (clientRef.current?.connected) {
      clientRef.current.publish({ destination, body: JSON.stringify(body) });
    }
  };

  return { send };
};
