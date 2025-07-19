declare global {
  namespace NodeJS {
    interface Global {
      testUtils: {
        generateUuid: () => string;
        createMockDate: () => Date;
        createMockJwtToken: () => string;
        createMockUser: () => {
          id: string;
          email: string;
          username: string;
        };
        createMockRequest: (overrides?: any) => any;
        createMockResponse: () => any;
      };
      mockServiceResponses: {
        userService: {
          healthy: { status: string; service: string };
          users: Array<{ id: string; email: string; username: string }>;
          auth: { token: string; user: { id: string; email: string } };
        };
        templateService: {
          healthy: { status: string; service: string };
          templates: Array<{ id: string; title: string; category: string }>;
          search: { results: any[]; total: number };
        };
        aiAgentService: {
          healthy: { status: string; service: string };
          agents: Array<{ id: string; name: string; type: string }>;
        };
        generationService: {
          healthy: { status: string; service: string };
          generations: Array<{ id: string; status: string; imageUrl: string }>;
        };
      };
    }
  }

  var testUtils: NodeJS.Global['testUtils'];
  var mockServiceResponses: NodeJS.Global['mockServiceResponses'];
}

export {};
