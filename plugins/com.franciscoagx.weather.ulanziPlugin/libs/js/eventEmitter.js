const EventEmitter = (() => {
  const listeners = new Map();

  return {
    on(name, callback) {
      if (!listeners.has(name)) listeners.set(name, new Set());
      const subscribers = listeners.get(name);
      subscribers.add(callback);
      return () => subscribers.delete(callback);
    },

    emit(name, data) {
      listeners.get(name)?.forEach(callback => callback(data));
    },
  };
})();
