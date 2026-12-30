import axiosClient from './axiosClient';

export function getMediaBaseUrl() {
  const apiUrl = axiosClient.defaults.baseURL || '';
  return apiUrl.replace(/\/api\/?$/, '');
}

export async function fetchMedia(params = {}) {
  const { data } = await axiosClient.get('/media', { params });
  return data;
}

export async function uploadMedia(formData) {
  const { data } = await axiosClient.post('/media', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function deleteMedia(id) {
  const { data } = await axiosClient.delete(`/media/${id}`);
  return data;
}
