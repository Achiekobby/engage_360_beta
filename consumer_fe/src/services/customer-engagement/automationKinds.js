// The tab the user opens decides which of these goes into the settings and media paths.
export const AUTOMATION_KINDS = ['birthday', 'welcome', 'anniversary', 'holidays'];

export const isAutomationKind = (kindId) => AUTOMATION_KINDS.includes(kindId);
