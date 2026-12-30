import axiosClient from './axiosClient';

export async function fetchClubShortlists(userId) {
  const { data } = await axiosClient.get('/club-manager/shortlist', {
    params: userId ? { userId } : {},
  });
  return data;
}

export async function toggleClubShortlist(payload) {
  const { data } = await axiosClient.post('/club-manager/shortlist/toggle', payload);
  return data;
}

export async function fetchClubActivities(userId) {
  const { data } = await axiosClient.get('/club-manager/activities', {
    params: userId ? { userId } : {},
  });
  return data;
}

export async function logClubActivity(payload) {
  const { data } = await axiosClient.post('/club-manager/activities', payload);
  return data;
}
