// services/complaintService.js
const complaintQueries = require('../data/complaintQueries');
const cache = require('../utils/cache'); // Assuming you want to cache complaints
const logger = require('../utils/logger');

const CACHE_TTL = 3600; // 1 hour

const createComplaint = async (complaintData) => {
  const newComplaint = await complaintQueries.createComplaint(complaintData);
  // Invalidate relevant caches
  await cache.deleteCache('allComplaints');
  return newComplaint;
};

const getComplaintById = async (complaintId) => {
  const cacheKey = `complaint:${complaintId}`;
  let complaint = await cache.getCache(cacheKey);

  if (complaint) {
    logger.info(`Complaint ${complaintId} found in cache.`);
    return complaint;
  }

  complaint = await complaintQueries.getComplaintById(complaintId);
  if (complaint) {
    await cache.setCache(cacheKey, complaint, CACHE_TTL);
  }
  return complaint;
};

const getAllComplaints = async () => {
  const cacheKey = 'allComplaints';
  let complaints = await cache.getCache(cacheKey);

  if (complaints) {
    logger.info('All complaints found in cache.');
    return complaints;
  }

  complaints = await complaintQueries.getAllComplaints();
  if (complaints && complaints.length > 0) {
    await cache.setCache(cacheKey, complaints, CACHE_TTL);
  }
  return complaints;
};

const updateComplaint = async (complaintId, complaintData) => {
  const success = await complaintQueries.updateComplaint(complaintId, complaintData);
  if (success) {
    await cache.deleteCache(`complaint:${complaintId}`);
    await cache.deleteCache('allComplaints');
  }
  return success;
};

const deleteComplaint = async (complaintId) => {
  const success = await complaintQueries.deleteComplaint(complaintId);
  if (success) {
    await cache.deleteCache(`complaint:${complaintId}`);
    await cache.deleteCache('allComplaints');
  }
  return success;
};

module.exports = {
  createComplaint,
  getComplaintById,
  getAllComplaints,
  updateComplaint,
  deleteComplaint
};