import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 60000,
});

export const getHealth = async () => {
  const { data } = await api.get('/health');
  return data;
};

export const fetchStories = async (params = {}) => {
  const { data } = await api.get('/stories', { params });
  return data;
};

export const fetchStoryById = async (id) => {
  const { data } = await api.get(`/stories/${id}`);
  return data;
};

export const createStory = async (payload) => {
  const { data } = await api.post('/stories', payload);
  return data;
};

export const updateStory = async (id, payload) => {
  const { data } = await api.put(`/stories/${id}`, payload);
  return data;
};

export const deleteStory = async (id) => {
  const { data } = await api.delete(`/stories/${id}`);
  return data;
};

export const generateScenes = async (id) => {
  const { data } = await api.post(`/stories/${id}/generate-scenes`);
  return data;
};

export const generateImages = async (id, payload = {}) => {
  const { data } = await api.post(`/stories/${id}/generate-images`, payload);
  return data;
};

export const generateAudio = async (id, payload = {}) => {
  const { data } = await api.post(`/stories/${id}/generate-audio`, payload);
  return data;
};

export const updateScene = async (storyId, sceneId, payload) => {
  const { data } = await api.put(`/stories/${storyId}/scenes/${sceneId}`, payload);
  return data;
};

export const deleteScene = async (storyId, sceneId) => {
  const { data } = await api.delete(`/stories/${storyId}/scenes/${sceneId}`);
  return data;
};

export default api;
