// services/candidateInterviewService.js
const candidateInterviewQueries = require('../data/candidateInterviewQueries');
const cache = require('../utils/cache');
const logger = require('../utils/logger');

const CACHE_TTL = 3600; // 1 hour

const createInterview = async (interviewData) => {
  const newInterview = await candidateInterviewQueries.createInterview(interviewData);
  await cache.deleteCache('allInterviews');
  return newInterview;
};

const getAllInterviews = async () => {
  const cacheKey = 'allInterviews';
  let interviews = await cache.getCache(cacheKey);

  if (interviews) {
    logger.info('All interviews found in cache.');
    return interviews;
  }

  interviews = await candidateInterviewQueries.getAllInterviews();
  if (interviews && interviews.length > 0) {
    await cache.setCache(cacheKey, interviews, CACHE_TTL);
  }
  return interviews;
};

const getInterviewById = async (interviewId) => {
  const cacheKey = `interview:${interviewId}`;
  let interview = await cache.getCache(cacheKey);

  if (interview) {
    logger.info(`Interview ${interviewId} found in cache.`);
    return interview;
  }

  interview = await candidateInterviewQueries.getInterviewById(interviewId);
  if (interview) {
    await cache.setCache(cacheKey, interview, CACHE_TTL);
  }
  return interview;
};

const updateInterview = async (interviewId, interviewData) => {
  const updatedInterview = await candidateInterviewQueries.updateInterview(interviewId, interviewData);
  if (updatedInterview) {
    await cache.deleteCache(`interview:${interviewId}`);
    await cache.deleteCache('allInterviews');
  }
  return updatedInterview;
};

const deleteInterview = async (interviewId) => {
  const success = await candidateInterviewQueries.deleteInterview(interviewId);
  if (success) {
    await cache.deleteCache(`interview:${interviewId}`);
    await cache.deleteCache('allInterviews');
  }
  return success;
};

module.exports = {
  createInterview,
  getAllInterviews,
  getInterviewById,
  updateInterview,
  deleteInterview
};