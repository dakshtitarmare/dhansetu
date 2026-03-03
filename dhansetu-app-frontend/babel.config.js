/** @type {import('expo/babel-config').ExpoConfig} */
module.exports = function (api) {
    api.cache(true);
    return {
        presets: ['babel-preset-expo'],
        plugins: [
            // Reanimated plugin must be LAST
            'react-native-reanimated/plugin',
        ],
    };
};
