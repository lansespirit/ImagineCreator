declare global {
  namespace NodeJS {
    interface Global {
      testUtils: {
        generateUuid: () => string;
        createMockUser: () => any;
        createMockTemplate: () => any;
        createMockCategory: () => any;
      };
    }
  }

  var testUtils: {
    generateUuid: () => string;
    createMockUser: () => any;
    createMockTemplate: () => any;
    createMockCategory: () => any;
  };
}

export {};