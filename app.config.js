// Config dynamique au-dessus de `app.json` : variantes par store.
//
// `APP_STORE=amazon` (posé par le profil EAS `amazon`) adapte le manifest Android
// pour l'Amazon Appstore / Fire TV, sans rien changer au build Google Play :
// - `android.software.leanback` passe en `required="false"` (recommandation Amazon,
//   évite que des appareils Fire TV soient filtrés comme incompatibles) ;
// - retrait des permissions inutiles à l'app (fenêtre en surimpression, stockage
//   externe, vibration) pour ne pas alourdir la revue.
// Sans cette variable, la config renvoyée est strictement celle de `app.json`.
const AMAZON_BLOCKED_PERMISSIONS = [
    'android.permission.SYSTEM_ALERT_WINDOW',
    'android.permission.READ_EXTERNAL_STORAGE',
    'android.permission.WRITE_EXTERNAL_STORAGE',
    'android.permission.VIBRATE',
];

module.exports = ({ config }) => {
    if (process.env.APP_STORE !== 'amazon') return config;

    return {
        ...config,
        plugins: config.plugins.map((plugin) =>
            Array.isArray(plugin) && plugin[0] === '@react-native-tvos/config-tv'
                ? [plugin[0], { ...plugin[1], androidTVRequired: false }]
                : plugin,
        ),
        android: {
            ...config.android,
            blockedPermissions: AMAZON_BLOCKED_PERMISSIONS,
        },
    };
};
