<template>
  <div class="notification-center">
    <transition-group name="notification" tag="div">
      <div
        v-for="notification in notifications"
        :key="notification.id"
        class="notification"
        @click="handleNotificationClick(notification)"
      >
        <div class="notification-content">
          <span class="notification-icon">📢</span>
          <span class="notification-message">{{ notification.message }}</span>
        </div>
      </div>
    </transition-group>
  </div>
</template>

<script setup lang="ts">
import { useNotificationsStore, type Notification } from '../stores/notifications';
import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';

const router = useRouter();
const notificationsStore = useNotificationsStore();
const { notifications } = storeToRefs(notificationsStore);
const { removeNotification } = notificationsStore;

function handleNotificationClick(notification: Notification) {
  // If notification has a blogId, navigate to that blog
  if (notification.blogId) {
    // Navigate to blogs page if not already there
    if (router.currentRoute.value.name !== 'blogs') {
      router.push('/blogs').then(() => {
        scrollToBlog(notification.blogId!);
      });
    } else {
      scrollToBlog(notification.blogId);
    }
  }
  
  // Remove notification after clicking
  removeNotification(notification.id);
}

function scrollToBlog(blogId: number) {
  // Try to find the blog element, with retries in case blogs are still loading
  let attempts = 0;
  const maxAttempts = 10;
  
  const tryScroll = () => {
    const blogElement = document.getElementById(`blog-${blogId}`);
    if (blogElement) {
      blogElement.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'center' 
      });
      // Highlight the blog briefly
      blogElement.style.transition = 'box-shadow 0.3s ease';
      blogElement.style.boxShadow = '0 15px 40px rgba(99, 102, 241, 0.5)';
      setTimeout(() => {
        if (blogElement) {
          blogElement.style.boxShadow = '';
        }
      }, 2000);
    } else if (attempts < maxAttempts) {
      attempts++;
      setTimeout(tryScroll, 200);
    }
  };
  
  tryScroll();
}
</script>

<style scoped>
.notification-center {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  max-width: 420px;
  pointer-events: none;
}

.notification {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  padding: 1.25rem 1.5rem;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  cursor: pointer;
  transition: all 0.3s ease;
  border-left: 4px solid var(--primary);
  pointer-events: auto;
  position: relative;
  overflow: hidden;
}

.notification::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.notification:hover {
  transform: translateX(-8px) scale(1.02);
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.4);
}

.notification-content {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
}

.notification-icon {
  font-size: 1.75rem;
  flex-shrink: 0;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
}

.notification-message {
  flex: 1;
  font-size: 0.95rem;
  color: var(--dark);
  font-weight: 500;
  line-height: 1.5;
}

.notification-enter-active {
  transition: all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

.notification-leave-active {
  transition: all 0.3s ease;
}

.notification-enter-from {
  opacity: 0;
  transform: translateX(120%) scale(0.8);
}

.notification-leave-to {
  opacity: 0;
  transform: translateX(120%) scale(0.8);
}

@media (max-width: 768px) {
  .notification-center {
    right: 10px;
    left: 10px;
    max-width: none;
  }

  .notification {
    padding: 1rem 1.25rem;
  }
}
</style>

