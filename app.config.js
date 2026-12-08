module.exports = ({ config }) => ({
  ...config,
  experiments: {
    ...config.experiments,
    ...(process.env.FITTRACK_PAGES ? { baseUrl: '/fittrack' } : {}),
  },
});
