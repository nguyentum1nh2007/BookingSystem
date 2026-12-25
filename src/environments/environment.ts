export const environment = {
    production: false,
    supabaseUrl: 'https://bgqyrdemmcdjjgrxfjwk.supabase.co',
    supabaseKey: 'sb_publishable_zOxAuwkTtr_aBginaVpnGA_DEF9spEv',

    get restUrl() { return `${this.supabaseUrl}/rest/v1`; },
    get authUrl() { return `${this.supabaseUrl}/auth/v1`; }
};