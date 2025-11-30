import { defineStore } from 'pinia';
import { ref } from 'vue';

export interface Notification {
  id: number;
  message: string;
  timestamp: Date;
  blogId?: number; // Optional blog ID for navigation
}

export const useNotificationsStore = defineStore('notifications', () => {
  const notifications = ref<Notification[]>([]);

  function addNotification(message: string, blogId?: number) {
    const notification: Notification = {
      id: Date.now(),
      message,
      timestamp: new Date(),
      blogId,
    };
    notifications.value.unshift(notification);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
      removeNotification(notification.id);
    }, 5000);
  }

  function removeNotification(id: number) {
    const index = notifications.value.findIndex((n) => n.id === id);
    if (index > -1) {
      notifications.value.splice(index, 1);
    }
  }

  function clearAll() {
    notifications.value = [];
  }

  return {
    notifications,
    addNotification,
    removeNotification,
    clearAll,
  };
});

