module.exports = {
  parserOptions: {
    ecmaFeatures: {
      jsx: true,
    },
    ecmaVersion: 2021,
    sourceType: "module",
  },
  plugins: ["react-native"],
  rules: {
    "react-native/no-raw-text": 2,
  },
};
