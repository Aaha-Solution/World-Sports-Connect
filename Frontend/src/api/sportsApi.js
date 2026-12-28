import axiosClient from './axiosClient';

export async function fetchSportsCampaigns() {
  const { data } = await axiosClient.get('/sports');
  return data;
}

export async function createSportsCampaign(payload) {
  const { data } = await axiosClient.post('/sports', payload);
  return data;
}

export async function updateSportsCampaign(id, payload) {
  const { data } = await axiosClient.put(`/sports/${id}`, payload);
  return data;
}
