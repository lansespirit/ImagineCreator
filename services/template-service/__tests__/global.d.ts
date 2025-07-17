import { INestApplication } from '@nestjs/common';
import { TestingModule } from '@nestjs/testing';

declare global {
  var testApp: INestApplication;
  var testModule: TestingModule;
  
  interface E2EUtils {
    getApp: () => INestApplication;
    getModule: () => TestingModule;
    createTestData: {
      promptTemplate: (overrides?: Record<string, any>) => Record<string, any>;
    };
  }
  
  var e2eUtils: E2EUtils;
}

export {};