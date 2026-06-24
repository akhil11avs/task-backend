import logger from '../config/logger.js';

const requestLogger = (req, res, next) => {
  logger.info({
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    query: req.query
  });
  next();
};

export default requestLogger;
