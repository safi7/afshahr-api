export type Env = {
  Variables: {
    tenantId: string;
    user?: {
      id: string;
      email: string;
      role: string;
    };
  };
};

export type Locale = 'ps' | 'fa' | 'en' | 'fr' | 'nl';
