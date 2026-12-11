export type Environment = 'dev' | 'prod' | 'local';

export interface EnvironmentConfig {
    apiBaseUrl: string;
    scriptSrc: string;
    siteId: string;
    trackUrl?: string;
    wsKey?: string;
    wsHost?: string;
    wsPort?: string;
}

export const ENVIRONMENTS: Record<Environment, EnvironmentConfig> = {
    dev: {
        apiBaseUrl: process.env.NEXT_PUBLIC_DEMO_BEHAVORA_DEV_API_BASE_URL || 'https://dev.behavora.com',
        scriptSrc: process.env.NEXT_PUBLIC_DEMO_BEHAVORA_DEV_SCRIPT_SRC || 'https://dev-cdn.behavora.com/widget/loader.js',
        siteId: process.env.NEXT_PUBLIC_DEMO_BEHAVORA_DEV_SITE_ID,
        wsKey: process.env.NEXT_PUBLIC_DEMO_BEHAVORA_DEV_WS_KEY,
        wsHost: process.env.NEXT_PUBLIC_DEMO_BEHAVORA_DEV_WS_HOST || 'dev.behavora.com',
        wsPort: process.env.NEXT_PUBLIC_DEMO_BEHAVORA_DEV_WS_PORT || '443',
    },
    prod: {
        apiBaseUrl: process.env.NEXT_PUBLIC_DEMO_BEHAVORA_PROD_API_BASE_URL || 'https://app.behavora.com',
        scriptSrc: process.env.NEXT_PUBLIC_DEMO_BEHAVORA_PROD_SCRIPT_SRC || 'https://cdn.behavora.com/widget/loader.js',
        siteId: process.env.NEXT_PUBLIC_DEMO_BEHAVORA_PROD_SITE_ID,
    },
    local: {
        apiBaseUrl: process.env.NEXT_PUBLIC_DEMO_BEHAVORA_LOCAL_API_BASE_URL || 'http://127.0.0.1:8082',
        scriptSrc: process.env.NEXT_PUBLIC_DEMO_BEHAVORA_LOCAL_SCRIPT_SRC || 'http://localhost:5173/dist/journey-predictor-widget.umd.js',
        siteId: process.env.NEXT_PUBLIC_DEMO_BEHAVORA_LOCAL_SITE_ID,
        // Locally the track service runs in its own container (behavora-track-service), not in the Laravel one
        trackUrl: process.env.NEXT_PUBLIC_DEMO_BEHAVORA_LOCAL_TRACK_URL || 'http://127.0.0.1:8092/api/v2/track',
        wsKey: process.env.NEXT_PUBLIC_DEMO_BEHAVORA_LOCAL_WS_KEY,
        wsHost: process.env.NEXT_PUBLIC_DEMO_BEHAVORA_LOCAL_WS_HOST || 'localhost',
        wsPort: process.env.NEXT_PUBLIC_DEMO_BEHAVORA_LOCAL_WS_PORT || '8080',
    },
};

export const LOCAL_CONFIG_KEY = 'behavora_local_config';

export const DEFAULT_ENVIRONMENT: Environment = 'prod';

export const getEnvironmentConfig = (env: Environment): EnvironmentConfig => {
    const base = ENVIRONMENTS[env];
    if (env !== 'local') return base;

    try {
        const saved = localStorage.getItem(LOCAL_CONFIG_KEY);
        if (saved) {
            const overrides = JSON.parse(saved) as Partial<EnvironmentConfig>;
            return { ...base, ...overrides };
        }
    } catch { }
    return base;
};
