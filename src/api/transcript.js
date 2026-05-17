import axios from "./axios";

export const fetchMeetingTranscriptAPI = (meetingId) => {
  return axios.get(`/transcripts/meetings/${meetingId}/transcript`);
};

export const resolveSpeakerAPI = (utteranceId, data) => {
  return axios.patch(`/utterances/${utteranceId}/resolve-speaker`, data);
};

export const confirmSpeakersAPI = (meetingId, data) => {
  return axios.patch(`/utterances/${meetingId}/confirm-speakers`, data);
};

export const updateUtteranceAPI = (utteranceId, data) => {
  return axios.patch(`/utterances/utterances/${utteranceId}`, data);
};
