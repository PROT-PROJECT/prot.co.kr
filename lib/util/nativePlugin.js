export const loadNativePlugin = async (pluginName, importModule) => {
    const {Capacitor} = await import("@capacitor/core");
    if (!Capacitor.isNativePlatform() || !Capacitor.isPluginAvailable(pluginName)) return null;

    const pluginModule = await importModule();
    return {plugin: pluginModule[pluginName]};
};
