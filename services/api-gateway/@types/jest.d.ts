declare global {
  namespace NodeJS {
    interface Global {
      testUtils: {
        generateUuid: () => string;
        createMockDate: () => Date;
        createMockJwtToken: () => string;
        createMockUser: () => any;
        createMockRequest: (overrides?: any) => any;
        createMockResponse: () => any;
        createMockTemplate: () => any;
        createMockCategory: () => any;
      };
      mockServiceResponses: {
        userService: any;
        templateService: any;
        aiAgentService: any;
        generationService: any;
      };
    }
  }

  var testUtils: {
    generateUuid: () => string;
    createMockDate: () => Date;
    createMockJwtToken: () => string;
    createMockUser: () => any;
    createMockRequest: (overrides?: any) => any;
    createMockResponse: () => any;
    createMockTemplate: () => any;
    createMockCategory: () => any;
  };

  var mockServiceResponses: {
    userService: any;
    templateService: any;
    aiAgentService: any;
    generationService: any;
  };
}

export {};
