<template>
  <div class="blogs-container">
    <div class="header">
      <div class="header-title">
        <h1>Blog Posts</h1>
        <p v-if="authStore.user" class="welcome-message">
          Welcome back, <span class="user-name">{{ authStore.user.name }}</span>! 👋
        </p>
      </div>
      <div class="header-actions">
        <button @click="showCreateForm = true" class="create-btn">
          ✏️ Create New Blog
        </button>
        <button @click="handleLogout" class="logout-btn">🚪 Logout</button>
      </div>
    </div>

    <div v-if="showCreateForm" class="create-blog-overlay" @click.self="cancelCreate">
      <div class="create-blog-form">
        <h2>Create New Blog</h2>
        <form @submit.prevent="handleCreateBlog">
          <div class="form-group">
            <label for="title">Title</label>
            <input
              id="title"
              v-model="newBlog.title"
              type="text"
              required
              placeholder="Enter blog title"
            />
          </div>
          <div class="form-group">
            <label for="content">Content</label>
            <textarea
              id="content"
              v-model="newBlog.content"
              required
              rows="10"
              placeholder="Write your blog content here..."
            ></textarea>
          </div>
          <div class="form-actions">
            <button type="submit" :disabled="creating">
              {{ creating ? 'Creating...' : 'Create Blog' }}
            </button>
            <button type="button" @click="cancelCreate" class="cancel-btn">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>

    <div v-if="loading" class="loading">Loading blogs...</div>
    <div v-if="error" class="error">{{ error }}</div>

    <div v-if="blogs.length === 0 && !loading" class="no-blogs">
      No blogs yet. Be the first to create one!
    </div>

    <div class="blogs-list">
      <div 
        v-for="blog in blogs" 
        :key="blog.id" 
        :id="`blog-${blog.id}`"
        class="blog-card"
      >
        <h3>{{ blog.title }}</h3>
        <p class="blog-content">{{ blog.content }}</p>
        <div class="blog-meta">
          <span class="author">By: {{ blog.author.name }}</span>
          <span class="date">{{ formatDate(blog.createdAt) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useQuery, useMutation, useSubscription } from '@vue/apollo-composable';
import gql from 'graphql-tag';
import { useAuthStore } from '../stores/auth';
import { useNotificationsStore } from '../stores/notifications';

const router = useRouter();
const authStore = useAuthStore();
const notificationsStore = useNotificationsStore();

const showCreateForm = ref(false);
const newBlog = ref({ title: '', content: '' });
const creating = ref(false);

const BLOGS_QUERY = gql`
  query Blogs {
    blogs {
      id
      title
      content
      createdAt
      author {
        id
        name
        email
      }
    }
  }
`;

const CREATE_BLOG_MUTATION = gql`
  mutation CreateBlog($createBlogInput: CreateBlogDto!) {
    createBlog(createBlogInput: $createBlogInput) {
      id
      title
      content
      createdAt
      author {
        id
        name
        email
      }
    }
  }
`;

const BLOG_CREATED_SUBSCRIPTION = gql`
  subscription BlogCreated {
    blogCreated {
      id
      title
      content
      createdAt
      author {
        id
        name
        email
      }
    }
  }
`;

const { result, loading, error, refetch } = useQuery(BLOGS_QUERY);
const { mutate: createBlog } = useMutation(CREATE_BLOG_MUTATION);

const blogs = computed(() => result.value?.blogs || []);

// Subscribe to new blog notifications
const { result: subscriptionResult } = useSubscription(BLOG_CREATED_SUBSCRIPTION);

watch(subscriptionResult, (newBlog) => {
  if (newBlog?.blogCreated) {
    const blog = newBlog.blogCreated;
    // Only show notification if the current user is not the author
    if (authStore.user && blog.author.id !== authStore.user.id) {
      notificationsStore.addNotification(
        `New blog published: "${blog.title}" by ${blog.author.name}`,
        blog.id
      );
    }
    // Refetch blogs to get the updated list
    refetch();
  }
});

const handleCreateBlog = async () => {
  creating.value = true;
  try {
    await createBlog({
      createBlogInput: {
        title: newBlog.value.title,
        content: newBlog.value.content,
      },
    });
    newBlog.value = { title: '', content: '' };
    showCreateForm.value = false;
    await refetch();
  } catch (err: any) {
    console.error('Error creating blog:', err);
  } finally {
    creating.value = false;
  }
};

const cancelCreate = () => {
  newBlog.value = { title: '', content: '' };
  showCreateForm.value = false;
};

const handleLogout = () => {
  authStore.logout();
  router.push('/login');
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString();
};

onMounted(() => {
  if (!authStore.isAuthenticated) {
    router.push('/login');
  }
});
</script>

<style scoped>
.blogs-container {
  width: 100%;
  min-height: 100vh;
  padding: 2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  margin: 0;
  box-sizing: border-box;
  overflow-x: hidden;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1rem;
  max-width: 1200px;
  margin-left: auto;
  margin-right: auto;
}

.header-title {
  flex: 1;
}

.header h1 {
  font-size: 2.5rem;
  font-weight: 700;
  color: white;
  margin: 0 0 0.5rem 0;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
}

.welcome-message {
  color: rgba(255, 255, 255, 0.9);
  font-size: 1rem;
  margin: 0;
  text-shadow: 0 1px 5px rgba(0, 0, 0, 0.2);
}

.user-name {
  font-weight: 600;
  color: white;
  text-decoration: underline;
  text-decoration-color: rgba(255, 255, 255, 0.5);
}

.header-actions {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.create-btn,
.logout-btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

.create-btn {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
}

.create-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(16, 185, 129, 0.4);
}

.logout-btn {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  color: white;
}

.logout-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(239, 68, 68, 0.4);
}

.create-blog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(5px);
  z-index: 1000;
  padding: 0;
  margin: 0;
  animation: fadeIn 0.3s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.create-blog-form {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  padding: 2.5rem;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  width: 100%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  margin: 0 auto;
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.create-blog-form h2 {
  margin-top: 0;
  margin-bottom: 1.5rem;
  font-size: 1.5rem;
  font-weight: 700;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.form-group {
  margin-bottom: 1.5rem;
}

label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: var(--dark);
  font-size: 0.9rem;
}

input,
textarea {
  width: 100%;
  padding: 0.875rem 1rem;
  border: 2px solid var(--gray-lighter);
  border-radius: 10px;
  font-size: 1rem;
  box-sizing: border-box;
  font-family: inherit;
  transition: all 0.3s ease;
  background: var(--white);
}

input:focus,
textarea:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
}

textarea {
  resize: vertical;
  min-height: 150px;
}

.form-actions {
  display: flex;
  gap: 1rem;
  margin-top: 1.5rem;
}

.form-actions button {
  padding: 0.875rem 1.5rem;
  border: none;
  border-radius: 10px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.form-actions button[type='submit'] {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 4px 15px rgba(99, 102, 241, 0.4);
}

.form-actions button[type='submit']:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(99, 102, 241, 0.5);
}

.form-actions button[type='submit']:disabled {
  background: var(--gray-light);
  cursor: not-allowed;
  box-shadow: none;
  transform: none;
}

.cancel-btn {
  background: var(--gray);
  color: white;
}

.cancel-btn:hover {
  background: var(--dark-light);
  transform: translateY(-2px);
}

.loading,
.error,
.no-blogs {
  text-align: center;
  padding: 3rem;
  font-size: 1.1rem;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  color: var(--dark);
  max-width: 1200px;
  margin: 0 auto;
}

.error {
  color: var(--danger);
  background: rgba(239, 68, 68, 0.1);
  border: 2px solid rgba(239, 68, 68, 0.3);
}

.no-blogs {
  color: var(--gray);
}

.blogs-list {
  display: grid;
  gap: 1.5rem;
  max-width: 1200px;
  margin: 0 auto;
}

.blog-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  padding: 2rem;
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.blog-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.3);
}

.blog-card h3 {
  margin-top: 0;
  margin-bottom: 1rem;
  color: var(--dark);
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1.3;
}

.blog-content {
  white-space: pre-wrap;
  line-height: 1.8;
  margin-bottom: 1.5rem;
  color: var(--dark-light);
  font-size: 1rem;
}

.blog-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 1.5rem;
  border-top: 2px solid var(--gray-lighter);
  font-size: 0.9rem;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.author {
  font-weight: 600;
  color: var(--primary);
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.author::before {
  content: '👤';
}

.date {
  color: var(--gray);
  font-weight: 500;
}

@media (max-width: 768px) {
  .blogs-container {
    padding: 1rem;
  }

  .header h1 {
    font-size: 2rem;
  }

  .create-blog-form {
    padding: 2rem 1.5rem;
    margin: 0 1rem;
    max-width: calc(100% - 2rem);
  }

  .blog-card {
    padding: 1.5rem;
  }
}
</style>

